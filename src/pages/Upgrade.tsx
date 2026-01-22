import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, Zap, Crown, Rocket, Clock, ShieldCheck } from "lucide-react";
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

  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
      setTimeout(() => trackViewContent(), 1000);
    }
  }, []);

  const planNameToId: Record<string, string> = {
    "Basic": "free",
    "Start": "essential",
    "Pro": "pro",
    "ProMax": "pro",
    "Gratis": "free",
    "Iniciante": "free",
    "Plus": "essential",
    "Crescimento": "essential",
    "Essencial": "essential",
    "Empresarial": "pro",
    "Profissional": "pro",
  };

  const planOrder = ["free", "essential", "pro"];
  const currentPlanId = planNameToId[user?.plan || "Gratis"] || "free";
  const currentPlanIndex = planOrder.indexOf(currentPlanId);

  const formatCpfCnpj = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      return numbers
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
    }
  };

  const handleCpfCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCpfCnpj(e.target.value);
    setCpfCnpj(formatted.slice(0, 18));
  };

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
      badge: null,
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
      badge: "Mais escolhido",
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
      highlighted: currentPlanId === "free" || currentPlanId === "essential",
      badge: "Mais completo",
      cta: "Quero ser ProMax",
    },
  ].map(plan => ({
    ...plan,
    current: plan.id === currentPlanId,
    isUpgrade: planOrder.indexOf(plan.id) > currentPlanIndex,
    isDowngrade: planOrder.indexOf(plan.id) < currentPlanIndex,
  }));

  const handleSelectPlan = async (planId: string) => {
    if (planId === "free") {
      toast.info("Para fazer downgrade, entre em contato com o suporte.");
      return;
    }
    if (!user?.id || !user?.email) {
      toast.error("Erro: usuário não identificado. Faça login novamente.");
      return;
    }
    if (showCpfInput) {
      const saved = await saveCpfCnpj();
      if (!saved) return;
    }
    setIsLoading(true);
    setSelectedPlan(planId);
    try {
      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: planId,
          period: isAnnual ? "annual" : "monthly",
          userId: user.id,
          customerEmail: user.email,
          customerName: user.name || user.email,
          cpfCnpj: cpfCnpj || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.paymentUrl) {
        if (data.needsCpfCnpj) {
          setShowCpfInput(true);
          setCpfCnpj("");
          setIsLoading(false);
          setSelectedPlan(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        throw new Error(data.error || "Erro ao criar pagamento");
      }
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
    <section className="min-h-screen bg-neutral-50 py-12 px-4">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 -right-32 w-[400px] h-[400px] bg-emerald-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -left-32 w-[300px] h-[300px] bg-blue-100/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        {/* Back link */}
        <Link
          to="/propostas"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Logo size="lg" />
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            {currentPlanId === "free"
              ? <>Feche mais orçamentos com <span className="text-emerald-600">propostas profissionais</span></>
              : currentPlanId === "pro"
              ? "Você está no plano completo!"
              : "Desbloqueie todo seu potencial"}
          </h1>

          <p className="text-lg text-neutral-500 mb-6 max-w-2xl mx-auto">
            {currentPlanId === "free"
              ? "Clientes confiam mais em quem se apresenta bem. Propostas bonitas fecham mais rápido."
              : currentPlanId === "pro"
              ? "Você tem acesso ilimitado a tudo. Aproveite!"
              : `Você está no ${user?.plan}. Veja o que está perdendo.`}
          </p>

          {/* Social Proof */}
          <div className="inline-flex items-center gap-3 bg-white border border-neutral-200/80 px-4 py-2.5 rounded-full text-sm shadow-sm mb-6">
            <div className="flex -space-x-2">
              <div className="w-7 h-7 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-xs">🧑‍🌾</div>
              <div className="w-7 h-7 rounded-full bg-emerald-200 border-2 border-white flex items-center justify-center text-xs">👨‍🌾</div>
              <div className="w-7 h-7 rounded-full bg-emerald-300 border-2 border-white flex items-center justify-center text-xs">👩‍🌾</div>
            </div>
            <span className="text-neutral-600">
              <strong className="text-neutral-900">+500 jardineiros</strong> já usam
            </span>
          </div>

          {/* Billing Toggle */}
          <div className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center p-1 bg-white rounded-full border border-neutral-200/80 shadow-sm">
              <button
                onClick={() => setIsAnnual(false)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium transition-all",
                  !isAnnual
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                Mensal
              </button>
              <button
                onClick={() => setIsAnnual(true)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2",
                  isAnnual
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                Anual
                <span className={cn(
                  "text-xs px-2 py-0.5 rounded-full font-semibold",
                  isAnnual ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
                )}>
                  -15%
                </span>
              </button>
            </div>

            {/* Urgency */}
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium px-4 py-2 rounded-full mt-2">
              <Clock size={14} />
              Preço de lançamento — aproveite antes que aumente
            </div>
          </div>
        </div>

        {/* CPF/CNPJ Input */}
        {showCpfInput && (
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 mb-8 max-w-md mx-auto shadow-sm">
            <h3 className="font-semibold text-neutral-900 mb-2">Informe seu CPF ou CNPJ</h3>
            <p className="text-sm text-neutral-500 mb-4">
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
                className="border-neutral-200"
              />
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative bg-white rounded-2xl p-6 md:p-8 transition-all duration-300 flex flex-col cursor-pointer",
                "hover:-translate-y-1 hover:shadow-xl active:scale-[0.98]",
                plan.current
                  ? "border-2 border-emerald-500 shadow-lg md:scale-[1.02] z-10 hover:shadow-emerald-200/50"
                  : plan.highlighted
                  ? "border-2 border-emerald-500 shadow-xl md:scale-[1.02] z-10 hover:shadow-emerald-200/50"
                  : "border border-neutral-200/80 hover:border-emerald-300",
                plan.isDowngrade && "opacity-50 hover:translate-y-0 hover:shadow-none cursor-not-allowed"
              )}
            >
              {/* Badge */}
              {plan.current ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-medium px-3 py-1 rounded-full shadow">
                    <Check size={12} />
                    Seu plano
                  </span>
                </div>
              ) : plan.highlighted && plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-medium px-3 py-1 rounded-full shadow">
                    {plan.id === "pro" ? <Rocket size={12} /> : <Crown size={12} />}
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan header */}
              <div className="text-center mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3",
                  plan.current || plan.highlighted ? "bg-emerald-50" : "bg-neutral-100"
                )}>
                  <plan.icon className={plan.current || plan.highlighted ? "text-emerald-600" : "text-neutral-400"} size={24} />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-neutral-500">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="text-center mb-6 pb-6 border-b border-neutral-100">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-semibold tracking-tight text-neutral-900">
                    {plan.monthlyPrice === 0 ? "Grátis" : `R$ ${isAnnual ? plan.annualPrice : plan.monthlyPrice}`}
                  </span>
                  {plan.monthlyPrice > 0 && <span className="text-neutral-500">/mês</span>}
                </div>
                {isAnnual && plan.monthlyPrice > 0 && (
                  <p className="text-xs text-neutral-400 mt-1">
                    Cobrado R$ {plan.annualPrice * 12}/ano
                  </p>
                )}
                {plan.id === "essential" && (
                  <p className="text-xs text-emerald-600 mt-2 font-medium">
                    Menos que 1 hora de trabalho por mês
                  </p>
                )}
                {plan.id === "pro" && (
                  <p className="text-xs text-emerald-600 mt-2 font-medium">
                    1 proposta aprovada paga o ano
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm">
                    <div className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                      plan.current || plan.highlighted ? "bg-emerald-50" : "bg-neutral-100"
                    )}>
                      <Check className={plan.current || plan.highlighted ? "text-emerald-600" : "text-neutral-400"} size={12} />
                    </div>
                    <span className="text-neutral-600">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <button
                onClick={() => !plan.current && !plan.isDowngrade && handleSelectPlan(plan.id)}
                disabled={plan.current || plan.isDowngrade || (isLoading && selectedPlan === plan.id) || (showCpfInput && !cpfCnpj && plan.id !== "free")}
                className={cn(
                  "w-full py-3 rounded-full text-sm font-medium transition-all",
                  plan.current
                    ? "bg-neutral-100 text-neutral-400 cursor-default"
                    : plan.highlighted
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                    : plan.isDowngrade
                    ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                    : "bg-neutral-100 hover:bg-neutral-200 text-neutral-900"
                )}
              >
                {isLoading && selectedPlan === plan.id ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processando...
                  </span>
                ) : plan.current ? (
                  <span className="flex items-center justify-center gap-2">
                    <Check size={16} />
                    Seu plano atual
                  </span>
                ) : plan.isDowngrade ? (
                  "—"
                ) : (
                  plan.cta
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Guarantee */}
        <div className="relative bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200 rounded-2xl p-8 md:p-10 mb-8 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-200/20 rounded-full blur-xl translate-y-1/2 -translate-x-1/2" />

          <div className="relative flex flex-col md:flex-row items-center gap-6 md:gap-8">
            {/* Icon */}
            <div className="flex-shrink-0">
              <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center border border-emerald-100">
                <ShieldCheck className="text-emerald-500" size={40} />
              </div>
            </div>

            {/* Content */}
            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl font-semibold text-emerald-900 mb-2">Garantia de 7 dias</h2>
              <p className="text-emerald-700 text-lg mb-3">
                Teste sem risco. Se não sentir diferença nas suas propostas, devolvemos <strong>100% do valor</strong>.
              </p>
              <p className="text-emerald-600 text-sm font-medium">
                Sem perguntas. Sem burocracia. Sem letras pequenas.
              </p>
            </div>
          </div>
        </div>

        {/* Help */}
        <div className="text-center">
          <p className="text-sm text-neutral-500 mb-3">Ainda tem dúvidas?</p>
          <a
            href="https://wa.me/5551992185607?text=Olá! Tenho dúvidas sobre os planos do JARDINEI."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-sm font-medium rounded-full transition-colors"
          >
            Falar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
