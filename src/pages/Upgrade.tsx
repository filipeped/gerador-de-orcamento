import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, Zap, Crown, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function Upgrade() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: "free",
      name: "Grátis",
      description: "Para começar",
      monthlyPrice: 0,
      annualPrice: 0,
      icon: Zap,
      features: [
        "5 propostas/mês",
        "10 clientes",
        "Catálogo básico (100 plantas)",
        "Envio por WhatsApp",
        "Suporte por e-mail",
      ],
      highlighted: false,
      current: false,
    },
    {
      id: "essential",
      name: "Essencial",
      description: "Mais popular",
      monthlyPrice: 49,
      annualPrice: 39,
      icon: Crown,
      features: [
        "30 propostas/mês",
        "100 clientes",
        "Catálogo completo (500+ plantas)",
        "Envio por WhatsApp e E-mail",
        "Notificações de visualização",
        "Assinatura digital",
        "Personalização de marca",
        "Suporte prioritário",
      ],
      highlighted: true,
      current: true,
    },
    {
      id: "pro",
      name: "Profissional",
      description: "Para equipes",
      monthlyPrice: 99,
      annualPrice: 79,
      icon: Rocket,
      features: [
        "Propostas ilimitadas",
        "Clientes ilimitados",
        "Catálogo completo + customização",
        "Múltiplos usuários (até 5)",
        "Relatórios avançados",
        "API de integração",
        "Domínio personalizado",
        "Gerente de sucesso dedicado",
        "Onboarding personalizado",
      ],
      highlighted: false,
      current: false,
    },
  ];

  const handleSelectPlan = (planId: string) => {
    if (planId === "essential") {
      toast.info("Você já está no plano Essencial!");
      return;
    }
    setSelectedPlan(planId);
    toast.success(`Plano ${plans.find(p => p.id === planId)?.name} selecionado!`);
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
              Escolha o plano ideal para você
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Desbloqueie todo o potencial do JARDINEI e leve seu negócio de jardinagem
              para o próximo nível.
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

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative bg-card rounded-2xl border-2 p-6 transition-all",
                plan.highlighted
                  ? "border-primary shadow-lg scale-105"
                  : "border-border hover:border-primary/50",
                plan.current && "ring-2 ring-accent ring-offset-2"
              )}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-1 rounded-full">
                    Mais popular
                  </span>
                </div>
              )}

              {plan.current && (
                <div className="absolute -top-4 right-4">
                  <span className="bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    Seu plano
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4",
                  plan.highlighted ? "bg-primary/10" : "bg-muted"
                )}>
                  <plan.icon className={plan.highlighted ? "text-primary" : "text-muted-foreground"} size={28} />
                </div>
                <h3 className="text-xl font-semibold mb-1">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>

              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">
                    R$ {isAnnual ? plan.annualPrice : plan.monthlyPrice}
                  </span>
                  <span className="text-muted-foreground">/mês</span>
                </div>
                {isAnnual && plan.monthlyPrice > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Cobrado anualmente (R$ {plan.annualPrice * 12}/ano)
                  </p>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm">
                    <Check className="text-primary flex-shrink-0 mt-0.5" size={16} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.highlighted ? "hero" : "outline"}
                className="w-full"
                onClick={() => handleSelectPlan(plan.id)}
                disabled={plan.current}
              >
                {plan.current ? "Plano atual" : plan.id === "free" ? "Fazer downgrade" : "Fazer upgrade"}
              </Button>
            </div>
          ))}
        </div>

        {/* FAQ or Additional Info */}
        <div className="bg-card rounded-2xl border border-border p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Precisa de ajuda para escolher?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Nossa equipe está pronta para ajudar você a encontrar o plano perfeito
            para o seu negócio. Agende uma demonstração gratuita!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" size="lg">
              Falar com especialista
            </Button>
            <Button variant="hero" size="lg">
              Agendar demonstração
            </Button>
          </div>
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
