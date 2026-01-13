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
    <section id="precos" className="py-20 md:py-32 bg-muted">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            Preços
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6">
            Planos que cabem no seu{" "}
            <span className="text-gradient">bolso</span>
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Comece grátis e faça upgrade quando precisar de mais.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 p-1 bg-background rounded-full border border-border">
            <button
              onClick={() => setIsAnnual(false)}
              className={cn(
                "px-6 py-2 rounded-full text-sm font-medium transition-all",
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
                "px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2",
                isAnnual 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Anual
              <span className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={cn(
                "relative",
                plan.featured ? "card-pricing-featured" : "card-pricing"
              )}
            >
              {/* Featured Badge */}
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-sm font-semibold px-4 py-1.5 rounded-full shadow-lg">
                    <Sparkles size={14} />
                    Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl md:text-5xl font-bold">
                    R$ {isAnnual ? plan.price.annual : plan.price.monthly}
                  </span>
                  {plan.price.monthly > 0 && (
                    <span className="text-muted-foreground">/mês</span>
                  )}
                </div>
                {isAnnual && plan.price.monthly > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Cobrado anualmente (R$ {plan.price.annual * 12})
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="text-primary mt-0.5 flex-shrink-0" size={18} />
                    ) : (
                      <X className="text-muted-foreground/50 mt-0.5 flex-shrink-0" size={18} />
                    )}
                    <span className={cn(
                      "text-sm",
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
                className="w-full"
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
