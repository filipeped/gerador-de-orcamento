import { Link } from "react-router-dom";
import { Check, X, Sparkles, Crown } from "lucide-react";

export function PricingSection() {
  const plans = [
    {
      name: "Iniciante",
      description: "Comece a impressionar seus clientes",
      price: "R$ 0",
      period: "para sempre",
      cta: "Começar Grátis",
      popular: false,
      features: [
        { text: "5 propostas por mês", included: true },
        { text: "Até 10 clientes cadastrados", included: true },
        { text: "Catálogo com 100 plantas", included: true },
        { text: "Envio direto por WhatsApp", included: true },
        { text: "Sua marca nas propostas", included: false },
        { text: "Notificação de visualização", included: false },
        { text: "Assinatura digital", included: false },
      ],
    },
    {
      name: "Crescimento",
      description: "Ideal para fechar mais negócios",
      price: "R$ 39",
      originalPrice: "R$ 49",
      period: "/mês",
      cta: "Testar 7 Dias Grátis",
      popular: true,
      badge: "Mais Escolhido",
      features: [
        { text: "30 propostas por mês", included: true },
        { text: "Até 100 clientes cadastrados", included: true },
        { text: "Catálogo completo (500+ plantas)", included: true },
        { text: "Saiba quando o cliente visualizou", included: true },
        { text: "Assinatura digital integrada", included: true },
        { text: "Sua marca nas propostas", included: true },
        { text: "Suporte prioritário via WhatsApp", included: true },
      ],
    },
    {
      name: "Empresarial",
      description: "Para empresas que querem escalar",
      price: "R$ 79",
      originalPrice: "R$ 99",
      period: "/mês",
      cta: "Testar 7 Dias Grátis",
      popular: false,
      features: [
        { text: "Tudo do Crescimento +", included: true },
        { text: "Propostas ilimitadas", included: true },
        { text: "Equipe com até 5 usuários", included: true },
        { text: "Relatórios e métricas avançadas", included: true },
        { text: "Integração via API", included: true },
        { text: "Gerente de sucesso dedicado", included: true },
        { text: "Onboarding personalizado", included: true },
      ],
    },
  ];

  return (
    <section id="precos" className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Precos Simples
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Invista menos que um{" "}
            <span className="text-emerald-600">orcamento perdido</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Se voce fechar apenas 1 orcamento a mais por mes, o plano ja se paga.
          </p>
        </div>

        {/* ROI Calculator hint */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 bg-white border border-neutral-200/80 px-5 py-2.5 rounded-full text-sm shadow-sm">
            <Sparkles size={16} className="text-amber-500" />
            <span className="text-neutral-600">Orcamento medio: <strong className="text-neutral-900">R$ 800</strong></span>
            <span className="w-1 h-1 rounded-full bg-neutral-300" />
            <span className="text-neutral-600">ROI: <strong className="text-emerald-600">1.500%+</strong></span>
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
        <div className="text-center mt-10">
          <p className="text-sm text-neutral-500">
            7 dias de teste gratis nos planos pagos • Cancele quando quiser • Sem multa
          </p>
        </div>
      </div>
    </section>
  );
}
