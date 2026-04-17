import { memo } from "react";
import { Link } from "react-router-dom";
import { Check, Crown, ShieldCheck } from "lucide-react";

export const PricingSection = memo(function PricingSection() {
  const plans = [
    {
      name: "Gratis",
      description: "Pra conhecer o Jardinei",
      price: "R$ 0",
      originalPrice: null as string | null,
      period: "",
      note: null as string | null,
      cta: "Criar Conta",
      popular: false,
      badge: null as string | null,
      highlight: false,
      paid: false,
      features: [
        "5 propostas pra conhecer",
        "Propostas com marca JARDINEI",
        "Sem compromisso",
      ],
    },
    {
      name: "Mensal",
      description: "Pra quem quer fechar mais",
      price: "R$ 97",
      originalPrice: null as string | null,
      period: "/mes",
      note: null as string | null,
      cta: "Assinar Mensal",
      popular: false,
      badge: null as string | null,
      highlight: false,
      paid: true,
      features: [
        "Sua marca em cada orcamento",
        "Cliente aprova pelo celular",
        "Notificacao quando cliente abrir",
        "Parece uma empresa grande",
        "30 propostas por mes",
      ],
    },
    {
      name: "Anual",
      description: "Tudo do Mensal, sem limites",
      price: "R$ 67",
      originalPrice: "R$ 97",
      period: "/mes",
      note: "Cobrado R$ 804/ano",
      cta: "Quero o melhor preco",
      popular: true,
      badge: "Mais Escolhido",
      highlight: true,
      paid: true,
      features: [
        "Tudo do Mensal sem nenhum limite",
        "Propostas e clientes ilimitados",
        "Catalogo completo de plantas",
        "Suporte prioritario no WhatsApp",
        "Economize R$ 360 comparado ao Mensal",
      ],
    },
  ];

  return (
    <section id="precos" className="py-12 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-5 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-3">
            Invista em você mesmo
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium tracking-tight text-neutral-900 mb-4 leading-tight">
            R$97/mês é o preço de um almoço por semana.{" "}
            <span className="text-emerald-600">Um serviço a mais paga 20x.</span>
          </h2>
          <p className="text-neutral-600 max-w-xl mx-auto text-base md:text-lg leading-relaxed">
            Recusar é literalmente <strong className="text-neutral-900">pagar pra perder dinheiro</strong>. Cada mês que você não usa o Jardinei são serviços que vão pro bolso do concorrente.
          </p>
          <div className="inline-flex items-center gap-2 mt-5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-medium px-4 py-2 rounded-full">
            <Check size={14} />
            1 serviço de R$1.500 paga o plano Anual <strong>inteiro</strong>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto items-stretch">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative rounded-2xl p-6 md:p-7 transition-all duration-300 flex flex-col ${
                plan.popular && plan.highlight
                  ? "border-2 border-emerald-500 shadow-2xl shadow-emerald-500/20 md:scale-[1.05] bg-white z-10 hover:shadow-emerald-500/30"
                  : plan.popular
                    ? "border-2 border-emerald-500 shadow-lg md:scale-[1.02] bg-white"
                    : "border border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm"
              }`}
            >
              {/* Selecionado - só no Anual */}
              {plan.highlight && (
                <div className="absolute top-4 right-4">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                    <Check className="text-white w-3.5 h-3.5" strokeWidth={3} />
                  </div>
                </div>
              )}

              {/* Popular Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className={`inline-flex items-center gap-1.5 text-white text-xs font-medium px-3 py-1 rounded-full ${
                    plan.highlight ? "bg-emerald-600" : "bg-emerald-500"
                  }`}>
                    <Crown size={12} />
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-5">
                <h3 className="text-lg font-semibold text-neutral-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-neutral-500 mb-3">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {plan.originalPrice && (
                    <span className="text-lg text-neutral-400 line-through mr-1">{plan.originalPrice}</span>
                  )}
                  <span className="text-3xl font-bold text-neutral-900">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-neutral-500">{plan.period}</span>
                  )}
                </div>
                {plan.note && (
                  <p className="text-xs text-neutral-400 mt-1">{plan.note}</p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="text-emerald-600 w-3 h-3" />
                    </div>
                    <span className="text-sm text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Selo garantia só nos planos pagos */}
              {plan.paid && (
                <div className="flex items-center justify-center gap-1.5 mb-3 text-xs text-emerald-700 bg-emerald-50 rounded-full py-2 px-3">
                  <ShieldCheck size={14} />
                  <span className="font-medium">Garantia 7 dias · Devolvemos 100%</span>
                </div>
              )}

              {/* CTA - Planos pagos vão pro checkout, grátis vai pro cadastro */}
              <Link
                to={
                  plan.paid
                    ? `/checkout?plan=${plan.name === "Anual" ? "pro" : "essential"}`
                    : "/cadastro"
                }
                className={`block w-full py-2.5 text-center rounded-full text-sm font-medium transition-colors mt-auto ${
                  plan.paid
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
