import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, Zap, Crown, Rocket, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

export default function Upgrade() {
  const { user } = useAuth();
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [showCpfInput, setShowCpfInput] = useState(false);
  const hasTracked = useRef(false);

  // 🎯 Tracking: PageView + ViewContent (página de preços)
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;

      // PageView imediato
      trackPageView().then((success) => {
        console.log('📄 Upgrade: PageView tracked:', success);
      });

      // ViewContent após 1 segundo (usuário vendo preços)
      setTimeout(() => {
        trackViewContent().then((success) => {
          console.log('👁️ Upgrade: ViewContent tracked:', success);
        });
      }, 1000);
    }
  }, []);

  // Mapear nome do plano para ID
  const planNameToId: Record<string, string> = {
    "Basic": "free",
    "Start": "essential",
    "Pro": "pro",
    // Fallbacks para nomes antigos
    "Gratis": "free",
    "Iniciante": "free",
    "Plus": "essential",
    "Crescimento": "essential",
    "Essencial": "essential",
    "Empresarial": "pro",
    "Profissional": "pro",
  };

  // Ordem dos planos (para saber qual é upgrade)
  const planOrder = ["free", "essential", "pro"];

  const currentPlanId = planNameToId[user?.plan || "Gratis"] || "free";
  const currentPlanIndex = planOrder.indexOf(currentPlanId);

  // Formatar CPF/CNPJ
  const formatCpfCnpj = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      // CPF: 000.000.000-00
      return numbers
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      // CNPJ: 00.000.000/0000-00
      return numbers
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
    }
  };

  const handleCpfCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCpfCnpj(e.target.value);
    setCpfCnpj(formatted.slice(0, 18)); // Limitar tamanho
  };

  // Salvar CPF/CNPJ no perfil
  const saveCpfCnpj = async () => {
    if (!user?.id || !cpfCnpj) return false;

    const numbers = cpfCnpj.replace(/\D/g, "");
    if (numbers.length !== 11 && numbers.length !== 14) {
      toast.error("CPF deve ter 11 dígitos ou CNPJ deve ter 14 dígitos");
      return false;
    }

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ cnpj: cpfCnpj })
        .eq("user_id", user.id);

      if (error) throw error;

      setShowCpfInput(false);
      return true;
    } catch (error) {
      console.error("Erro ao salvar CPF/CNPJ:", error);
      toast.error("Erro ao salvar CPF/CNPJ");
      return false;
    }
  };

  const plans = [
    {
      id: "free",
      name: "Basic",
      description: "Comece a impressionar seus clientes",
      monthlyPrice: 0,
      annualPrice: 0,
      icon: Zap,
      features: [
        "5 propostas por mês",
        "Até 10 clientes cadastrados",
        "Catálogo com 100 plantas",
        "Envio direto por WhatsApp",
        "Suporte por e-mail",
      ],
      highlighted: false,
    },
    {
      id: "essential",
      name: "Start",
      description: "Ideal para quem quer fechar mais negócios",
      monthlyPrice: 49,
      annualPrice: 39,
      icon: Crown,
      features: [
        "30 propostas por mês",
        "Até 100 clientes cadastrados",
        "Catálogo completo (500+ plantas)",
        "Envio por WhatsApp e E-mail",
        "Saiba quando o cliente visualizou",
        "Assinatura digital integrada",
        "Sua marca nas propostas",
        "Suporte prioritário via WhatsApp",
      ],
      highlighted: currentPlanId === "free",
    },
    {
      id: "pro",
      name: "Pro",
      description: "Para quem quer o máximo do JARDINEI",
      monthlyPrice: 99,
      annualPrice: 79,
      icon: Rocket,
      features: [
        "Propostas ilimitadas",
        "Clientes ilimitados",
        "Catálogo completo + plantas personalizadas",
        "Equipe com até 5 usuários",
        "Relatórios e métricas avançadas",
        "Integração via API",
        "Gerente de sucesso dedicado",
        "Onboarding personalizado",
      ],
      highlighted: currentPlanId === "essential",
    },
  ].map(plan => ({
    ...plan,
    current: plan.id === currentPlanId,
    isUpgrade: planOrder.indexOf(plan.id) > currentPlanIndex,
    isDowngrade: planOrder.indexOf(plan.id) < currentPlanIndex,
  }));

  const handleSelectPlan = async (planId: string) => {
    // Plano gratuito - não precisa de pagamento
    if (planId === "free") {
      toast.info("Para fazer downgrade, entre em contato com o suporte.");
      return;
    }

    if (!user?.id || !user?.email) {
      toast.error("Erro: usuário não identificado. Faça login novamente.");
      return;
    }

    // Se está mostrando o input de CPF/CNPJ, salvar primeiro
    if (showCpfInput) {
      const saved = await saveCpfCnpj();
      if (!saved) return;
    }

    setIsLoading(true);
    setSelectedPlan(planId);

    try {
      // Criar pagamento via API com user_id
      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: planId,
          period: isAnnual ? "annual" : "monthly",
          userId: user.id,
          customerEmail: user.email,
          customerName: user.name || user.email,
          cpfCnpj: cpfCnpj || undefined, // Passa direto se tiver
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.paymentUrl) {
        // Verificar se precisa preencher CPF/CNPJ
        if (data.needsCpfCnpj) {
          setShowCpfInput(true);
          setCpfCnpj("");
          setIsLoading(false);
          setSelectedPlan(null);
          // Scroll para o campo de CPF/CNPJ
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        throw new Error(data.error || "Erro ao criar pagamento");
      }

      // Redirecionar para o Asaas
      window.location.href = data.paymentUrl;
    } catch (error) {
      console.error("Erro ao criar pagamento:", error);
      const errorMessage = error instanceof Error ? error.message : "Erro ao processar pagamento. Tente novamente.";
      toast.error(errorMessage);
      setIsLoading(false);
      setSelectedPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-muted py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft size={16} />
            Voltar ao Dashboard
          </Link>

          <div className="flex items-center justify-center mb-8">
            <Logo size="lg" />
          </div>

          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
              {currentPlanId === "free"
                ? "Escolha o plano ideal para você"
                : currentPlanId === "pro"
                ? "Você está no melhor plano!"
                : "Gerencie seu plano"}
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {currentPlanId === "free"
                ? "Desbloqueie todo o potencial do JARDINEI e leve seu negócio de jardinagem para o próximo nível."
                : currentPlanId === "pro"
                ? "Você já tem acesso a todos os recursos do JARDINEI. Aproveite!"
                : `Você está no plano ${user?.plan}. Faça upgrade para desbloquear mais recursos.`}
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center gap-4 p-1 bg-card rounded-full border border-border">
              <button
                onClick={() => setIsAnnual(false)}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-colors",
                  !isAnnual ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Mensal
              </button>
              <button
                onClick={() => setIsAnnual(true)}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2",
                  isAnnual ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Anual
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full",
                  isAnnual ? "bg-accent text-accent-foreground" : "bg-accent/20 text-accent"
                )}>
                  -20%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* CPF/CNPJ Input - Mostra só depois de clicar em Assinar */}
        {showCpfInput && (
          <div className="bg-card rounded-2xl border border-primary/30 p-6 mb-8 max-w-md mx-auto shadow-sm">
            <h3 className="font-semibold text-foreground mb-2">Informe seu CPF ou CNPJ</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Para assinar um plano, precisamos do seu CPF ou CNPJ.
            </p>
            <div className="space-y-2">
              <Label htmlFor="cpfCnpj">CPF ou CNPJ</Label>
              <Input
                id="cpfCnpj"
                value={cpfCnpj}
                onChange={handleCpfCnpjChange}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-12 md:items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative bg-card rounded-2xl border-2 p-5 md:p-6 transition-all flex flex-col",
                plan.current
                  ? "border-primary shadow-xl md:scale-[1.02] z-10 bg-primary/5"
                  : plan.highlighted
                  ? "border-accent shadow-lg"
                  : "border-border hover:border-primary/50 hover:shadow-md",
                plan.isDowngrade && "opacity-60"
              )}
            >
              {plan.current ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full shadow-md whitespace-nowrap">
                    Seu plano atual
                  </span>
                </div>
              ) : plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-accent text-accent-foreground text-xs font-semibold px-4 py-1.5 rounded-full shadow-md whitespace-nowrap">
                    Recomendado
                  </span>
                </div>
              )}

              <div className={cn("text-center mb-5", (plan.highlighted || plan.current) && "mt-2")}>
                <div className={cn(
                  "w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-3",
                  plan.current ? "bg-primary/20" : plan.highlighted ? "bg-accent/10" : "bg-muted"
                )}>
                  <plan.icon className={plan.current ? "text-primary" : plan.highlighted ? "text-accent" : "text-muted-foreground"} size={24} />
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-1">{plan.name}</h3>
                <p className="text-xs md:text-sm text-muted-foreground">{plan.description}</p>
              </div>

              <div className="text-center mb-5 pb-5 border-b border-border">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-3xl md:text-4xl font-bold">
                    R$ {isAnnual ? plan.annualPrice : plan.monthlyPrice}
                  </span>
                  <span className="text-muted-foreground text-sm">/mês</span>
                </div>
                {isAnnual && plan.monthlyPrice > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Cobrado anualmente (R$ {plan.annualPrice * 12}/ano)
                  </p>
                )}
                {plan.monthlyPrice === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Grátis para sempre
                  </p>
                )}
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm">
                    <Check className={cn(
                      "flex-shrink-0 mt-0.5",
                      plan.current ? "text-primary" : plan.highlighted ? "text-accent" : "text-verde-500"
                    )} size={16} />
                    <span className={cn("text-muted-foreground", plan.isDowngrade && "line-through")}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.current ? "outline" : plan.highlighted ? "hero" : "outline"}
                className={cn(
                  "w-full mt-auto",
                  plan.highlighted && !plan.current && "shadow-md",
                  plan.current && "border-primary bg-primary/5 cursor-default"
                )}
                size="lg"
                onClick={() => !plan.current && !plan.isDowngrade && handleSelectPlan(plan.id)}
                disabled={plan.current || plan.isDowngrade || (isLoading && selectedPlan === plan.id) || (showCpfInput && !cpfCnpj && plan.id !== "free")}
              >
                {isLoading && selectedPlan === plan.id ? (
                  <>
                    <span className="animate-spin mr-2">&#9696;</span>
                    Redirecionando...
                  </>
                ) : plan.current ? (
                  <>
                    <Check className="mr-2" size={16} />
                    Seu plano atual
                  </>
                ) : plan.isDowngrade ? (
                  "Plano inferior"
                ) : (
                  <>
                    <CreditCard className="mr-2" size={16} />
                    {plan.isUpgrade ? "Fazer upgrade" : "Assinar agora"}
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className="bg-card rounded-2xl border border-border p-6 md:p-8 text-center">
          <h2 className="text-lg md:text-xl font-semibold mb-3">Dúvidas sobre os planos?</h2>
          <p className="text-muted-foreground mb-5 max-w-xl mx-auto text-sm md:text-base">
            Estamos aqui para ajudar. Entre em contato pelo WhatsApp e tire todas as suas dúvidas.
          </p>
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.open("https://wa.me/5551992185607?text=Olá! Tenho dúvidas sobre os planos.", "_blank")}
          >
            Falar pelo WhatsApp
          </Button>
        </div>

        {/* Guarantee */}
        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground">
            <strong>Garantia de 7 dias:</strong> Se não ficar satisfeito, devolvemos seu dinheiro.
            Sem perguntas, sem burocracia.
          </p>
        </div>
      </div>
    </div>
  );
}
