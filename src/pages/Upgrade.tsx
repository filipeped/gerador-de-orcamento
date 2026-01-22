import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, Zap, Crown, Rocket } from "lucide-react";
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
      description: "Para testar e conhecer",
      monthlyPrice: 0,
      annualPrice: 0,
      icon: Zap,
      features: [
        "5 propostas por mês",
        "Envio direto por WhatsApp",
        "Catálogo de plantas",
      ],
      highlighted: false,
      cta: "Plano atual",
    },
    {
      id: "essential",
      name: "Start",
      description: "Para fechar mais orçamentos",
      monthlyPrice: 67,
      annualPrice: 57,
      icon: Crown,
      features: [
        "30 propostas por mês",
        "Sua logo e marca nas propostas",
        "Envio direto por WhatsApp e E-mail",
        "Veja quando o cliente abriu",
        "Cliente aprova pelo celular",
        "Até 20 itens próprios no catálogo",
      ],
      highlighted: currentPlanId === "free",
      cta: "Começar agora",
    },
    {
      id: "pro",
      name: "ProMax",
      description: "Sem limites para crescer",
      monthlyPrice: 87,
      annualPrice: 74,
      icon: Rocket,
      features: [
        "Propostas ilimitadas",
        "Tudo do Start +",
        "Sem marca JARDINEI nas propostas",
        "Alerta no WhatsApp quando abrir/aprovar",
        "Itens próprios ilimitados no catálogo",
        "Suporte prioritário via WhatsApp",
      ],
      highlighted: currentPlanId === "essential",
      cta: "Quero ser ProMax",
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
                ? "Feche mais orçamentos com propostas profissionais"
                : currentPlanId === "pro"
                ? "Você está no plano completo!"
                : "Desbloqueie todo seu potencial"}
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {currentPlanId === "free"
                ? "Clientes confiam mais em quem se apresenta bem. Propostas bonitas fecham mais rápido."
                : currentPlanId === "pro"
                ? "Você tem acesso ilimitado a tudo. Aproveite!"
                : `Você está no ${user?.plan}. Veja o que está perdendo.`}
            </p>

            {/* Prova Social */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-verde-200 border-2 border-white flex items-center justify-center text-xs">🧑‍🌾</div>
                <div className="w-8 h-8 rounded-full bg-verde-300 border-2 border-white flex items-center justify-center text-xs">👨‍🌾</div>
                <div className="w-8 h-8 rounded-full bg-verde-400 border-2 border-white flex items-center justify-center text-xs">👩‍🌾</div>
              </div>
              <span className="text-sm text-muted-foreground">
                <strong className="text-foreground">+500 jardineiros</strong> já usam
              </span>
            </div>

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
                  -15%
                </span>
              </button>
            </div>

            {/* Urgência */}
            <p className="text-xs text-amber-600 mt-4 font-medium">
              🚀 Preço de lançamento — aproveite antes que aumente
            </p>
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
                    Mais escolhido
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
                    {plan.monthlyPrice === 0 ? "Grátis" : `R$ ${isAnnual ? plan.annualPrice : plan.monthlyPrice}`}
                  </span>
                  {plan.monthlyPrice > 0 && <span className="text-muted-foreground text-sm">/mês</span>}
                </div>
                {isAnnual && plan.monthlyPrice > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Cobrado anualmente (R$ {(plan.annualPrice * 12).toFixed(0)}/ano)
                  </p>
                )}
                {plan.id === "essential" && (
                  <p className="text-xs text-verde-600 mt-2 font-medium">
                    Menos que 1 hora de trabalho por mês
                  </p>
                )}
                {plan.id === "pro" && (
                  <p className="text-xs text-verde-600 mt-2 font-medium">
                    1 proposta aprovada paga o ano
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
                    Processando...
                  </>
                ) : plan.current ? (
                  <>
                    <Check className="mr-2" size={16} />
                    Seu plano atual
                  </>
                ) : plan.isDowngrade ? (
                  "—"
                ) : (
                  plan.cta
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Guarantee */}
        <div className="bg-verde-50 border border-verde-200 rounded-2xl p-6 md:p-8 text-center mb-8">
          <h2 className="text-lg md:text-xl font-semibold mb-2 text-verde-900">Teste sem risco</h2>
          <p className="text-verde-800 max-w-xl mx-auto text-sm md:text-base">
            Se em 7 dias você não sentir diferença nas suas propostas, devolvemos 100% do valor.
            Sem perguntas.
          </p>
        </div>

        {/* Help Section */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            Ainda tem dúvidas?
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open("https://wa.me/5551992185607?text=Olá! Tenho dúvidas sobre os planos do JARDINEI.", "_blank")}
          >
            Falar no WhatsApp
          </Button>
        </div>
      </div>
    </div>
  );
}
