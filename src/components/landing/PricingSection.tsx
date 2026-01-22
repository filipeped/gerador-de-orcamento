import { memo } from "react";
import { Link } from "react-router-dom";
import { Check, X, Sparkles, Crown } from "lucide-react";

export const PricingSection = memo(function PricingSection() {
  const plans = [
    {
      name: "Basic",
      description: "Para testar e conhecer",
      price: "Grátis",
      period: "",
      cta: "Começar Grátis",
      popular: false,
      features: [
        { text: "5 propostas por mês", included: true },
        { text: "Envio direto por WhatsApp", included: true },
        { text: "Catálogo de plantas", included: true },
        { text: "Veja quando o cliente abriu", included: false },
        { text: "Sua marca nas propostas", included: false },
      ],
    },
    {
      name: "Start",
      description: "Para fechar mais orçamentos",
      price: "R$ 57",
      originalPrice: "R$ 67",
      period: "/mês",
      cta: "Começar Agora",
      popular: true,
      badge: "Mais Escolhido",
      features: [
        { text: "30 propostas por mês", included: true },
        { text: "Sua logo e marca nas propostas", included: true },
        { text: "Envio direto por WhatsApp e E-mail", included: true },
        { text: "Veja quando o cliente abriu", included: true },
        { text: "Cliente aprova pelo celular", included: true },
        { text: "Até 20 itens próprios no catálogo", included: true },
      ],
    },
    {
      name: "ProMax",
      description: "Sem limites para crescer",
      price: "R$ 74",
      originalPrice: "R$ 87",
      period: "/mês",
      cta: "Quero ser ProMax",
      popular: false,
      features: [
        { text: "Propostas ilimitadas", included: true },
        { text: "Tudo do Start +", included: true },
        { text: "Sem marca JARDINEI nas propostas", included: true },
        { text: "Alerta no WhatsApp quando abrir/aprovar", included: true },
        { text: "Itens próprios ilimitados no catálogo", included: true },
        { text: "Suporte prioritário via WhatsApp", included: true },
      ],
    },
  ];

  return (
    <section id="precos" className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Preços
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            1 orçamento aprovado{" "}
            <span className="text-emerald-600">paga o ano inteiro</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Propostas profissionais fecham mais rápido. Simples assim.
          </p>
        </div>

        {/* Annual badge */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-full text-sm">
            <Sparkles size={16} className="text-emerald-600" />
            <span className="text-emerald-700 font-medium">Preços do plano anual (15% off)</span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-2xl p-6 md:p-8 transition-all duration-300 ${
                plan.popular
                  ? "border-2 border-emerald-500 shadow-lg md:scale-[1.02]"
                  : "border border-neutral-200/80 hover:border-neutral-300"
              }`}
            >
              {/* Popular Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-medium px-3 py-1 rounded-full">
                    <Crown size={12} />
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-neutral-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-neutral-500 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {plan.originalPrice && (
                    <span className="text-base text-neutral-400 line-through mr-2">
                      {plan.originalPrice}
                    </span>
                  )}
                  <span className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">{plan.price}</span>
                  <span className="text-sm text-neutral-500">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    {feature.included ? (
                      <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="text-emerald-600 w-3 h-3" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <X className="text-neutral-400 w-3 h-3" />
                      </div>
                    )}
                    <span
                      className={`text-sm ${
                        feature.included ? "text-neutral-700" : "text-neutral-400"
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                to="/cadastro"
                className={`block w-full py-3 text-center rounded-full text-sm font-medium transition-colors ${
                  plan.popular
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "bg-neutral-100 hover:bg-neutral-200 text-neutral-900"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Money back guarantee */}
        <div className="text-center mt-10 space-y-2">
          <p className="text-xs text-amber-600 font-medium">
            🚀 Preço de lançamento — aproveite antes que aumente
          </p>
          <p className="text-sm text-neutral-500">
            Garantia de 7 dias — não gostou, devolvemos seu dinheiro
          </p>
        </div>
      </div>
    </section>
  );
});
