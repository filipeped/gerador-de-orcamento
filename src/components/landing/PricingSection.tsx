import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Grátis",
      description: "Para começar a usar",
      price: { monthly: 0, annual: 0 },
      features: [
        { text: "5 propostas por mês", included: true },
        { text: "Catálogo de plantas", included: true },
        { text: "3 templates básicos", included: true },
        { text: "Com marca JARDINEI", included: false },
        { text: "Notificação de abertura", included: false },
        { text: "Assinatura digital", included: false },
      ],
      cta: "Começar Grátis",
      featured: false,
    },
    {
      name: "Essencial",
      description: "Para profissionais",
      price: { monthly: 49, annual: 39 },
      features: [
        { text: "30 propostas por mês", included: true },
        { text: "Catálogo completo", included: true },
        { text: "Todos os templates", included: true },
        { text: "Sem marca JARDINEI", included: true },
        { text: "Notificação de abertura", included: true },
        { text: "Assinatura digital", included: true },
      ],
      cta: "Começar Agora",
      featured: true,
    },
    {
      name: "Pro",
      description: "Para equipes",
      price: { monthly: 99, annual: 79 },
      features: [
        { text: "Propostas ilimitadas", included: true },
        { text: "Tudo do Essencial", included: true },
        { text: "Até 3 usuários", included: true },
        { text: "Relatórios avançados", included: true },
        { text: "Suporte prioritário", included: true },
        { text: "API de integração", included: true },
      ],
      cta: "Começar Agora",
      featured: false,
    },
  ];

  return (
    <section id="precos" className="py-16 md:py-24 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 md:mb-12">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Preços
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Planos que cabem no seu{" "}
            <span className="text-gradient">bolso</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground mb-6 md:mb-8">
            Comece grátis e faça upgrade quando precisar.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-background rounded-full border border-border">
            <button
              onClick={() => setIsAnnual(false)}
              className={cn(
                "px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-medium transition-all",
                !isAnnual
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Mensal
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={cn(
                "px-4 md:px-6 py-2 rounded-full text-xs md:text-sm font-medium transition-all flex items-center gap-1 md:gap-2",
                isAnnual
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Anual
              <span className="text-xs bg-accent text-accent-foreground px-1.5 md:px-2 py-0.5 rounded-full">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={cn(
                "relative bg-card rounded-2xl p-5 md:p-6 lg:p-8 border-2 transition-all duration-300",
                plan.featured
                  ? "border-primary shadow-card md:scale-105"
                  : "border-border hover:border-primary/50 hover:shadow-card-hover"
              )}
            >
              {/* Featured Badge */}
              {plan.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs md:text-sm font-semibold px-3 md:px-4 py-1 md:py-1.5 rounded-full shadow-lg">
                    <Sparkles size={12} />
                    Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-4 md:mb-6">
                <h3 className="text-lg md:text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-xs md:text-sm text-muted-foreground">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-4 md:mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl md:text-4xl lg:text-5xl font-bold">
                    R$ {isAnnual ? plan.price.annual : plan.price.monthly}
                  </span>
                  {plan.price.monthly > 0 && (
                    <span className="text-sm text-muted-foreground">/mês</span>
                  )}
                </div>
                {isAnnual && plan.price.monthly > 0 && (
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">
                    Cobrado anualmente (R$ {plan.price.annual * 12})
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2 md:space-y-3 mb-6 md:mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2 md:gap-3">
                    {feature.included ? (
                      <Check className="text-primary mt-0.5 flex-shrink-0" size={16} />
                    ) : (
                      <X className="text-muted-foreground/50 mt-0.5 flex-shrink-0" size={16} />
                    )}
                    <span className={cn(
                      "text-xs md:text-sm",
                      feature.included ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                variant={plan.featured ? "default" : "outline"}
                size="lg"
                className="w-full text-sm md:text-base"
                asChild
              >
                <Link to="/cadastro">{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
