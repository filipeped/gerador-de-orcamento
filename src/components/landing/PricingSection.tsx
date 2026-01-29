import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Crown, Zap, ShieldCheck } from "lucide-react";

export const PricingSection = memo(function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Teste Gratis",
      description: "Veja se funciona pra voce",
      priceMonthly: "R$ 0",
      priceAnnual: "R$ 0",
      period: "",
      cta: "Comecar Gratis",
      popular: false,
      features: [
        "Envie ate 5 propostas",
        "Cliente aprova pelo celular",
        "Sem cartao, sem compromisso",
      ],
    },
    {
      name: "Start",
      description: "Pra fechar mais servicos",
      priceMonthly: "R$ 67",
      priceAnnual: "R$ 57",
      originalPriceMonthly: null,
      originalPriceAnnual: "R$ 67",
      period: "/mes",
      cta: "Comecar Agora",
      popular: true,
      badge: "Mais Escolhido",
      features: [
        "30 propostas por mes",
        "Sua marca em todo orcamento",
        "Cliente aprova em 1 clique",
        "Historico completo de clientes",
        "Parece uma empresa grande",
      ],
    },
    {
      name: "ProMax",
      description: "Pra quem nao para de crescer",
      priceMonthly: "R$ 87",
      priceAnnual: "R$ 74",
      originalPriceMonthly: null,
      originalPriceAnnual: "R$ 87",
      period: "/mes",
      cta: "Quero ProMax",
      popular: false,
      highlight: true,
      features: [
        "Tudo do Start +",
        "Propostas ilimitadas",
        "Alerta WhatsApp quando aprovam",
        "Suporte direto no WhatsApp",
        "Relatorios de fechamento",
      ],
    },
  ];

  return (
    <section id="precos" className="py-16 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-4">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900 mb-3">
            1 orcamento aprovado{" "}
            <span className="text-emerald-600">paga o ano inteiro</span>
          </h2>
          <p className="text-neutral-500">
            Cliente confia mais em quem se apresenta bem
          </p>
          <p className="text-xs text-neutral-400 mt-2 bg-emerald-50 inline-block px-3 py-1.5 rounded-full">
            💡 Servico medio de R$1.500 = paga <strong className="text-emerald-600">26 meses</strong> do plano Start
          </p>
        </div>

        {/* Toggle Mensal/Anual */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <span className={`text-sm font-medium transition-colors ${!isAnnual ? 'text-neutral-900' : 'text-neutral-400'}`}>
            Mensal
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className={`relative w-14 h-7 rounded-full transition-colors ${isAnnual ? 'bg-emerald-500' : 'bg-neutral-300'}`}
          >
            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${isAnnual ? 'translate-x-8' : 'translate-x-1'}`} />
          </button>
          <span className={`text-sm font-medium transition-colors ${isAnnual ? 'text-neutral-900' : 'text-neutral-400'}`}>
            Anual
          </span>
          {isAnnual && (
            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-medium px-2 py-1 rounded-full">
              <Zap size={12} />
              15% OFF
            </span>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative bg-white rounded-2xl p-5 md:p-6 transition-all duration-300 ${
                plan.popular
                  ? "border-2 border-emerald-500 shadow-lg md:scale-[1.02]"
                  : "border border-neutral-200"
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
              <div className="text-center mb-5">
                <h3 className="text-lg font-semibold text-neutral-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-neutral-500 mb-3">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-2">
                  {isAnnual && plan.originalPriceAnnual && (
                    <span className="text-lg text-neutral-400 line-through">{plan.originalPriceAnnual}</span>
                  )}
                  <span className="text-3xl font-bold text-neutral-900">
                    {isAnnual ? plan.priceAnnual : plan.priceMonthly}
                  </span>
                  <span className="text-sm text-neutral-500">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-6">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="text-emerald-600 w-3 h-3" />
                    </div>
                    <span className="text-sm text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                to="/cadastro"
                className={`block w-full py-2.5 text-center rounded-full text-sm font-medium transition-colors ${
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

        {/* Guarantee + ROI */}
        <div className="text-center mt-8">
          <div className="inline-flex items-center gap-2 bg-neutral-100 px-4 py-2 rounded-full">
            <ShieldCheck size={18} className="text-emerald-600" />
            <span className="text-sm text-neutral-700 font-medium">7 dias de garantia incondicional</span>
          </div>
          <p className="text-xs text-neutral-400 mt-2">
            Cancele a qualquer momento
          </p>
          {/* Payment Methods */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="flex items-center gap-1.5 text-neutral-400">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.5 2.2c-5.5 0-10 4.5-10 10s4.5 10 10 10 10-4.5 10-10-4.5-10-10-10zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
              </svg>
              <span className="text-xs">Pix</span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-400">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zM4 8h16v2H4z"/>
              </svg>
              <span className="text-xs">Cartao</span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-400">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
              </svg>
              <span className="text-xs">Seguro</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
