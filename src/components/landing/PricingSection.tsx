import { Link } from "react-router-dom";
import { Check, X, Zap, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PricingSection() {
  const plans = [
    {
      name: "Grátis",
      description: "Pra começar a profissionalizar seus orçamentos",
      price: "R$ 0",
      period: "para sempre",
      cta: "Começar Grátis",
      ctaVariant: "outline" as const,
      popular: false,
      features: [
        { text: "5 propostas por mês", included: true },
        { text: "Catálogo básico de plantas", included: true },
        { text: "Envio por WhatsApp", included: true },
        { text: "Sua logo nas propostas", included: false },
        { text: "Notificação de visualização", included: false },
        { text: "Assinatura digital", included: false },
        { text: "Relatórios", included: false },
      ],
    },
    {
      name: "Essencial",
      description: "Pra quem quer fechar mais orçamentos",
      price: "R$ 49",
      originalPrice: "R$ 79",
      period: "/mês",
      cta: "Começar Teste Grátis",
      ctaVariant: "hero" as const,
      popular: true,
      badge: "Mais Popular",
      features: [
        { text: "Propostas ilimitadas", included: true },
        { text: "Catálogo completo (500+ plantas)", included: true },
        { text: "Envio por WhatsApp", included: true },
        { text: "Sua logo nas propostas", included: true },
        { text: "Notificação de visualização", included: true },
        { text: "Assinatura digital", included: true },
        { text: "Relatórios básicos", included: true },
      ],
    },
    {
      name: "Profissional",
      description: "Pra quem quer escalar o negócio",
      price: "R$ 99",
      originalPrice: "R$ 149",
      period: "/mês",
      cta: "Começar Teste Grátis",
      ctaVariant: "outline" as const,
      popular: false,
      features: [
        { text: "Tudo do Essencial +", included: true },
        { text: "Múltiplos usuários (até 3)", included: true },
        { text: "Agenda integrada", included: true },
        { text: "Relatórios avançados", included: true },
        { text: "Suporte prioritário", included: true },
        { text: "API para integrações", included: true },
        { text: "Treinamento 1:1", included: true },
      ],
    },
  ];

  return (
    <section id="precos" className="py-16 md:py-24 lg:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Preços Simples
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Invista menos que{" "}
            <span className="text-gradient">um orçamento perdido</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Se você fechar apenas 1 orçamento a mais por mês, o JARDINEI já se paga.
          </p>
        </div>

        {/* ROI Calculator hint */}
        <div className="text-center mb-10 md:mb-12">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent-foreground px-4 py-2 rounded-full text-sm">
            <Zap size={16} className="text-accent" />
            <span>Orçamento médio de jardinagem: <strong>R$ 800</strong></span>
            <span className="text-muted-foreground">•</span>
            <span>ROI: <strong>1.500%+</strong></span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-card rounded-xl sm:rounded-2xl border-2 p-4 sm:p-6 md:p-8 transition-all duration-300 hover:shadow-card-hover ${
                plan.popular
                  ? "border-primary shadow-lg md:scale-105"
                  : "border-border/50"
              }`}
            >
              {/* Popular Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    <Crown size={12} />
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-4 sm:mb-6">
                <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2">{plan.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {plan.originalPrice && (
                    <span className="text-base sm:text-lg text-muted-foreground line-through mr-2">
                      {plan.originalPrice}
                    </span>
                  )}
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold">{plan.price}</span>
                  <span className="text-xs sm:text-sm text-muted-foreground">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2 sm:gap-3">
                    {feature.included ? (
                      <Check className="text-primary flex-shrink-0 mt-0.5 w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    ) : (
                      <X className="text-muted-foreground/50 flex-shrink-0 mt-0.5 w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    )}
                    <span
                      className={`text-xs sm:text-sm ${
                        feature.included ? "text-foreground" : "text-muted-foreground/50"
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                variant={plan.ctaVariant}
                size="lg"
                className="w-full"
                asChild
              >
                <Link to="/cadastro">{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        {/* Money back guarantee */}
        <div className="text-center mt-10 md:mt-12">
          <p className="text-sm text-muted-foreground">
            7 dias de teste grátis nos planos pagos • Cancele quando quiser • Sem multa
          </p>
        </div>
      </div>
    </section>
  );
}
