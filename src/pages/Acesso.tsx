import { memo, useEffect, useRef, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  X,
  ShieldCheck,
  Star,
  Clock,
  Smartphone,
  TrendingUp,
  Crown,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { ProposalMockup } from "@/components/landing/ProposalMockup";
import { WhatsAppComparisonMockup } from "@/components/landing/WhatsAppComparisonMockup";
import { DashboardMockup } from "@/components/landing/DashboardMockup";
import { CreateProposalMockup } from "@/components/landing/CreateProposalMockup";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

const TestimonialsSection = lazy(() =>
  import("@/components/landing/TestimonialsSection").then((m) => ({
    default: m.TestimonialsSection,
  }))
);

// URL de destino pros CTAs (pode ser ajustado depois pra /cadastro?plan=pro)
const CTA_DESTINATION = "/cadastro";

export default function Acesso() {
  const hasTracked = useRef(false);

  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
      const t = setTimeout(() => trackViewContent(), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white">
      {/* Header mínimo */}
      <header className="border-b border-neutral-100 py-4">
        <div className="container mx-auto px-4 flex justify-center">
          <Logo />
        </div>
      </header>

      <main>
        <HeroBlock />
        <TrustBar />
        <PainBlock />
        <WhatsAppComparisonBlock />
        <HowItWorksBlock />
        <CreateProposalBlock />
        <DashboardBlock />
        <BeforeAfterBlock />
        <Suspense fallback={<div className="h-64" />}>
          <TestimonialsSection />
        </Suspense>
        <OfferBlock />
        <GuaranteeBlock />
        <FAQBlock />
        <FinalCTABlock />
        <MinimalFooter />
      </main>
    </div>
  );
}

// ============================================================================
// HERO
// ============================================================================
const HeroBlock = memo(function HeroBlock() {
  return (
    <section className="relative pt-12 md:pt-16 pb-8 md:pb-12 bg-gradient-to-b from-emerald-50/40 to-white">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <Zap size={14} />
            Feito pra paisagistas que querem faturar mais
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-neutral-900 leading-[1.1] mb-5">
            Pare de perder jardim pra quem manda orçamento{" "}
            <span className="text-emerald-600">no WhatsApp</span>
          </h1>

          <p className="text-base md:text-lg text-neutral-600 mb-8 max-w-2xl mx-auto">
            Crie propostas profissionais em 3 minutos. Cliente aprova direto
            no celular. Mais de <strong>500 paisagistas</strong> já fecham até 3x mais
            serviços com o Jardinei.
          </p>

          <Link
            to={CTA_DESTINATION}
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-xl shadow-emerald-500/25 text-base md:text-lg"
          >
            Quero Começar Agora
            <ArrowRight size={20} />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-6 text-xs text-neutral-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500" />
              Garantia 7 dias
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-500" />
              Sem contrato
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-500" />
              Cancele quando quiser
            </span>
          </div>
        </div>

        {/* iPhone mockup com proposta real */}
        <div className="mt-12 md:mt-16 mb-4">
          <ProposalMockup />
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// TRUST BAR
// ============================================================================
const TrustBar = memo(function TrustBar() {
  return (
    <section className="py-6 bg-white border-y border-neutral-100">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 text-neutral-500">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                R
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                M
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-700 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
            </div>
            <span className="text-sm font-semibold text-neutral-900">500+ paisagistas</span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm font-semibold text-neutral-900">4.9/5</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <TrendingUp size={16} className="text-emerald-500" />
            <span>Taxa de aprovação <strong className="text-neutral-900">80%+</strong></span>
          </div>
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// PAIN BLOCK
// ============================================================================
const PainBlock = memo(function PainBlock() {
  const pains = [
    "Cliente lê seu orçamento por texto no WhatsApp e some",
    "Concorrente manda PDF bonitinho e você fica pra trás",
    "Você gasta 40 min montando orçamento que vai ser ignorado",
    "Sem ter como acompanhar, nunca sabe se o cliente abriu",
  ];

  return (
    <section className="py-16 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <p className="text-xs font-medium text-red-500 uppercase tracking-wider mb-2">
            Isso já aconteceu com você?
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900">
            Você está{" "}
            <span className="text-red-500">perdendo serviço</span>{" "}
            e nem sabe
          </h2>
        </div>

        <div className="max-w-2xl mx-auto grid gap-3">
          {pains.map((pain, i) => (
            <div
              key={i}
              className="flex items-start gap-3 bg-white border border-neutral-200 rounded-xl p-4"
            >
              <div className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <X size={14} className="text-red-500" />
              </div>
              <p className="text-neutral-700">{pain}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// WHATSAPP COMPARISON BLOCK
// ============================================================================
const WhatsAppComparisonBlock = memo(function WhatsAppComparisonBlock() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
            A diferença na prática
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
            Mesmo jardim. Resultado{" "}
            <span className="text-emerald-600">totalmente diferente</span>.
          </h2>
          <p className="text-neutral-500">
            Olha como o cliente enxerga você antes e depois
          </p>
        </div>
        <WhatsAppComparisonMockup />
      </div>
    </section>
  );
});

// ============================================================================
// CREATE PROPOSAL BLOCK
// ============================================================================
const CreateProposalBlock = memo(function CreateProposalBlock() {
  return (
    <section className="py-16 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
            Do seu lado
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
            Crie uma proposta em{" "}
            <span className="text-emerald-600">3 minutos</span>
          </h2>
          <p className="text-neutral-500">
            Catálogo com 800+ plantas e serviços. Você só escolhe, coloca o valor e envia.
          </p>
        </div>
        <CreateProposalMockup />
      </div>
    </section>
  );
});

// ============================================================================
// DASHBOARD BLOCK
// ============================================================================
const DashboardBlock = memo(function DashboardBlock() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
            Seu controle total
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
            Acompanhe quem abriu,{" "}
            <span className="text-emerald-600">aprovou e fechou</span>
          </h2>
          <p className="text-neutral-500">
            Todas suas propostas num painel só. Saiba exatamente onde tá o dinheiro.
          </p>
        </div>
        <DashboardMockup />
      </div>
    </section>
  );
});

// ============================================================================
// HOW IT WORKS
// ============================================================================
const HowItWorksBlock = memo(function HowItWorksBlock() {
  const steps = [
    {
      n: "1",
      title: "Monte em 3 minutos",
      desc: "Escolha plantas, serviços e valores do nosso catálogo. Pronto.",
      icon: Clock,
    },
    {
      n: "2",
      title: "Envia pelo celular",
      desc: "Cliente recebe link com sua marca, fotos e tudo organizado.",
      icon: Smartphone,
    },
    {
      n: "3",
      title: "Cliente aprova na hora",
      desc: "Você recebe notificação e fecha o serviço com 1 clique.",
      icon: Check,
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
            Como funciona
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900">
            Sua primeira proposta profissional em{" "}
            <span className="text-emerald-600">menos de 5 minutos</span>
          </h2>
        </div>

        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div key={step.n} className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500 mb-4 shadow-lg shadow-emerald-500/25">
                <step.icon className="text-white" size={24} />
              </div>
              <div className="text-emerald-600 text-sm font-bold mb-1">
                PASSO {step.n}
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-neutral-500">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// BEFORE / AFTER
// ============================================================================
const BeforeAfterBlock = memo(function BeforeAfterBlock() {
  const before = [
    "Orçamento por texto confuso no WhatsApp",
    "Cliente lê e some sem responder",
    "40 minutos pra montar cada orçamento",
    "Taxa de aprovação baixa (~30%)",
    "Sem saber quando cliente abriu",
    "Concorrente parece mais profissional",
  ];

  const after = [
    "Proposta profissional com sua marca",
    "Cliente aprova na hora pelo celular",
    "3 minutos e a proposta tá pronta",
    "Taxa de aprovação até 80%",
    "Notificação quando cliente abrir",
    "Você é quem passa profissional",
  ];

  return (
    <section className="py-16 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
            O que muda na sua rotina
          </p>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900">
            De <span className="text-red-400">amador</span> para{" "}
            <span className="text-emerald-600">profissional</span>
          </h2>
        </div>

        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-4">
          {/* Antes */}
          <div className="bg-white border-2 border-red-100 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
                <X className="text-red-500" size={16} />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">Antes do Jardinei</h3>
            </div>
            <ul className="space-y-2.5">
              {before.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-neutral-600">
                  <X size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Depois */}
          <div className="bg-white border-2 border-emerald-500 rounded-2xl p-6 shadow-lg shadow-emerald-500/10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                <Check className="text-emerald-600" size={16} />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">Com o Jardinei</h3>
            </div>
            <ul className="space-y-2.5">
              {after.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                  <Check size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// OFFER (pricing simplificado - SÓ planos pagos)
// ============================================================================
const OfferBlock = memo(function OfferBlock() {
  const plans = [
    {
      name: "Mensal",
      description: "Pra começar sem compromisso",
      price: "R$ 97",
      period: "/mês",
      note: null,
      features: [
        "Propostas profissionais com sua marca",
        "Cliente aprova pelo celular",
        "Notificação quando cliente abrir",
        "30 propostas por mês",
        "Suporte por WhatsApp",
      ],
      cta: "Assinar Mensal",
      href: `${CTA_DESTINATION}?plan=essential`,
      highlight: false,
    },
    {
      name: "Anual",
      description: "A escolha de quem quer crescer de verdade",
      price: "R$ 67",
      period: "/mês",
      originalPrice: "R$ 97",
      note: "R$ 804/ano · economia de R$ 360",
      features: [
        "Tudo do Mensal sem limites",
        "Propostas e clientes ilimitados",
        "Catálogo completo de plantas",
        "Suporte prioritário no WhatsApp",
        "1 serviço de R$1.500 paga o ano inteiro",
      ],
      cta: "Quero o Anual",
      href: `${CTA_DESTINATION}?plan=pro`,
      highlight: true,
      badge: "Mais Escolhido",
    },
  ];

  return (
    <section id="planos" className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900 mb-3">
            1 orçamento aprovado{" "}
            <span className="text-emerald-600">paga o ano inteiro</span>
          </h2>
          <p className="text-neutral-500">
            Escolha seu plano e comece hoje mesmo
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 flex flex-col transition-all ${
                plan.highlight
                  ? "border-2 border-emerald-500 shadow-2xl shadow-emerald-500/15 bg-gradient-to-b from-emerald-50/60 to-white md:scale-[1.03] z-10"
                  : "border border-neutral-200 bg-white"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    <Crown size={12} />
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="text-center mb-5">
                <h3 className="text-xl font-semibold text-neutral-900 mb-1">
                  {plan.name}
                </h3>
                <p className="text-sm text-neutral-500 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  {plan.originalPrice && (
                    <span className="text-lg text-neutral-400 line-through mr-1">
                      {plan.originalPrice}
                    </span>
                  )}
                  <span className="text-4xl font-bold text-neutral-900">{plan.price}</span>
                  <span className="text-sm text-neutral-500">{plan.period}</span>
                </div>
                {plan.note && (
                  <p className="text-xs text-emerald-600 font-medium mt-1">{plan.note}</p>
                )}
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="text-emerald-600" size={12} />
                    </div>
                    <span className="text-sm text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Mini selo de garantia dentro do card */}
              <div className="flex items-center justify-center gap-1.5 mb-3 text-xs text-emerald-700 bg-emerald-50 rounded-full py-2 px-3">
                <ShieldCheck size={14} />
                <span className="font-medium">Garantia 7 dias · Devolvemos 100%</span>
              </div>

              <Link
                to={plan.href}
                className={`block w-full py-3 text-center rounded-full text-sm font-semibold transition-colors ${
                  plan.highlight
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                    : "bg-neutral-900 hover:bg-neutral-800 text-white"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// GUARANTEE BLOCK
// ============================================================================
const GuaranteeBlock = memo(function GuaranteeBlock() {
  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-8 md:p-12 text-center text-white overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <ShieldCheck size={300} className="absolute -right-10 -bottom-10" />
            </div>
            <div className="relative">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-5">
                <ShieldCheck size={32} />
              </div>
              <div className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
                RISCO ZERO PRA VOCÊ
              </div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
                Teste 7 dias. Não gostou?<br />
                Devolvemos <span className="underline">100% do seu dinheiro</span>.
              </h2>
              <p className="text-emerald-50 max-w-xl mx-auto text-base md:text-lg">
                Sem perguntas, sem burocracia, sem ligação de retenção chata.
                É só mandar mensagem que a gente devolve tudo no Pix. Simples assim.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// FAQ
// ============================================================================
const FAQBlock = memo(function FAQBlock() {
  const faqs = [
    {
      q: "Como funciona a garantia de 7 dias?",
      a: "Você testa por 7 dias. Se não gostar, manda mensagem pela plataforma ou WhatsApp e devolvemos 100% do valor no Pix. Sem perguntas.",
    },
    {
      q: "Preciso saber mexer em computador?",
      a: "Não. O Jardinei é pensado pra funcionar 100% no celular. Se você sabe usar WhatsApp, consegue usar o Jardinei.",
    },
    {
      q: "Posso cancelar quando quiser?",
      a: "Sim. Sem multa, sem fidelidade. Cancela direto pelas configurações e pronto.",
    },
    {
      q: "Como meu cliente vê a proposta?",
      a: "Você manda um link. Cliente abre no celular dele, vê sua proposta com fotos, valores, sua marca, tudo bonitinho. Aprova com 1 clique.",
    },
    {
      q: "Quais formas de pagamento?",
      a: "Pix (aprovação na hora), cartão de crédito (até 12x) e boleto. Tudo pelo Asaas, ambiente seguro.",
    },
    {
      q: "E se eu não gostar depois dos 7 dias?",
      a: "Sem problema, você cancela direto nas configurações e não paga mais. Zero fidelidade.",
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900">
            Perguntas <span className="text-emerald-600">frequentes</span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto space-y-3">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group bg-white rounded-xl border border-neutral-200 overflow-hidden"
            >
              <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                <span className="font-medium text-neutral-900 pr-4">{faq.q}</span>
                <span className="text-emerald-500 text-xl group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-5 pb-5 text-sm text-neutral-600">{faq.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// FINAL CTA
// ============================================================================
const FinalCTABlock = memo(function FinalCTABlock() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white to-emerald-50/50">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-4">
            O próximo jardim que você perder{" "}
            <span className="text-emerald-600">pode ser evitável</span>
          </h2>
          <p className="text-neutral-600 mb-8 text-base md:text-lg">
            Comece hoje e tenha sua primeira proposta profissional ainda essa semana.
          </p>
          <Link
            to={CTA_DESTINATION}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-xl shadow-emerald-500/25 text-base md:text-lg"
          >
            Quero Começar Agora
            <ArrowRight size={20} />
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-5 text-xs text-neutral-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500" />
              Garantia 7 dias
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-500" />
              Cancele quando quiser
            </span>
          </div>
        </div>
      </div>
    </section>
  );
});

// ============================================================================
// MINIMAL FOOTER
// ============================================================================
const MinimalFooter = memo(function MinimalFooter() {
  return (
    <footer className="border-t border-neutral-100 py-6 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} JARDINEI. Todos os direitos reservados.</p>
          <div className="flex gap-4">
            <Link to="/termos" className="hover:text-neutral-900">Termos</Link>
            <Link to="/privacidade" className="hover:text-neutral-900">Privacidade</Link>
          </div>
        </div>
      </div>
    </footer>
  );
});
