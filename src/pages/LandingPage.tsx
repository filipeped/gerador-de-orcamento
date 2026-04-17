import { useEffect, useRef, lazy, Suspense } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Check, TrendingUp, Clock, Award } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProof } from "@/components/landing/SocialProof";
import { VSLPlaceholder } from "@/components/landing/VSLPlaceholder";
import { WhatsAppComparisonMockup } from "@/components/landing/WhatsAppComparisonMockup";
import { CreateProposalMockup } from "@/components/landing/CreateProposalMockup";
import { DashboardMockup } from "@/components/landing/DashboardMockup";
import { useAuth } from "@/contexts/AuthContext";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

// Lazy load seções abaixo do fold para performance
const TestimonialsSection = lazy(() => import("@/components/landing/TestimonialsSection").then(m => ({ default: m.TestimonialsSection })));
const PricingSection = lazy(() => import("@/components/landing/PricingSection").then(m => ({ default: m.PricingSection })));
const FAQSection = lazy(() => import("@/components/landing/FAQSection").then(m => ({ default: m.FAQSection })));
const Footer = lazy(() => import("@/components/landing/Footer").then(m => ({ default: m.Footer })));

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const hasTracked = useRef(false);

  // Tracking: PageView + ViewContent (Pixel + CAPI)
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;

      // Disparar PageView com dual tracking (Pixel + CAPI)
      trackPageView().then((success) => {
        console.log('📄 LandingPage: PageView tracked:', success);
      });

      // Disparar ViewContent após 2 segundos (usuário está vendo conteúdo)
      const viewContentTimer = setTimeout(() => {
        trackViewContent().then((success) => {
          console.log('👁️ LandingPage: ViewContent tracked:', success);
        });
      }, 2000);

      return () => clearTimeout(viewContentTimer);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate("/propostas");
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Header />
      <main>
        <HeroSection />

        {/* VSL - Placeholder pro vídeo de vendas */}
        <section className="py-12 md:py-16 bg-white">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-6">
              <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
                Veja funcionando
              </p>
              <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
                60 segundos pra você entender{" "}
                <span className="text-emerald-600">por que funciona</span>
              </h2>
            </div>
            <VSLPlaceholder />
          </div>
        </section>

        <SocialProof />

        {/* Seção Problema - dor concreta com matemática */}
        <section className="py-12 md:py-24 bg-neutral-50">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xs font-medium text-red-500 uppercase tracking-wider mb-3">
                O verdadeiro problema
              </p>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium tracking-tight text-neutral-900 mb-6 leading-tight">
                Orçamento por WhatsApp tá te{" "}
                <span className="text-red-500">custando dinheiro.</span>
              </h2>

              <p className="text-neutral-700 text-base md:text-lg mb-4 leading-relaxed">
                Você mandou <strong>10 orçamentos</strong> esse mês. Fechou <strong>2</strong>. Os outros 8?
              </p>
              <p className="text-neutral-700 text-base md:text-lg mb-8 leading-relaxed">
                Foram pro concorrente que mandou um PDF com logo e foto.
              </p>

              {/* Cálculo do custo real */}
              <div className="bg-white border border-red-200 rounded-2xl p-6 md:p-8 mb-8 shadow-sm text-left">
                <p className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-3">Faz a conta:</p>
                <div className="space-y-2 font-mono text-sm md:text-base text-neutral-700">
                  <div className="flex items-center justify-between">
                    <span>Serviços perdidos por mês</span>
                    <span className="font-bold">8</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Ticket médio de cada</span>
                    <span className="font-bold">R$ 1.800</span>
                  </div>
                  <div className="border-t border-neutral-200 pt-2 flex items-center justify-between text-red-600 text-base md:text-lg font-bold">
                    <span>Dinheiro que deixou de entrar</span>
                    <span>R$ 14.400/mês</span>
                  </div>
                </div>
              </div>

              <p className="text-neutral-900 text-lg md:text-xl font-semibold">
                O problema não é o seu trabalho.<br />
                O problema é como o cliente <span className="text-emerald-600">enxerga</span> o seu orçamento.
              </p>
            </div>
          </div>
        </section>

        {/* Comparação WhatsApp amador × Jardinei profissional */}
        <section className="py-12 md:py-20 bg-white">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
                A diferença na prática
              </p>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
                Mesmo jardim. Resultado{" "}
                <span className="text-emerald-600">totalmente diferente.</span>
              </h2>
              <p className="text-sm md:text-base text-neutral-700 font-medium">
                Proposta Jardinei fecha <span className="text-emerald-600 font-bold">45%</span>
                {" · "}
                Orçamento WhatsApp fecha <span className="text-red-500 font-bold">15%</span>
              </p>
            </div>
            <WhatsAppComparisonMockup />
          </div>
        </section>

        {/* Tela de criar proposta */}
        <section className="py-12 md:py-20 bg-neutral-50">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
                Do seu lado
              </p>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
                Mais propostas,{" "}
                <span className="text-emerald-600">em menos tempo.</span>
              </h2>
              <p className="text-neutral-500">
                Catálogo com 800+ espécies. Você só escolhe, coloca o valor e envia. Proposta pronta em 3 minutos.
              </p>
            </div>
            <CreateProposalMockup />
          </div>
        </section>

        {/* Dashboard - faturamento visível */}
        <section className="py-12 md:py-20 bg-white">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
                Seu controle total
              </p>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-3">
                Acompanhe quem abriu,{" "}
                <span className="text-emerald-600">aprovou e pagou.</span>
              </h2>
              <p className="text-neutral-500">
                Todas suas propostas num painel só. Saiba exatamente quanto tá entrando e o que tá em aberto.
              </p>
            </div>
            <DashboardMockup />
          </div>
        </section>

        {/* Seção Resultado - feche/fature/cobre */}
        <section className="py-12 md:py-20 bg-gradient-to-b from-emerald-50/50 to-white">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-2">
                O resultado final
              </p>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-8">
                Feche mais. <span className="text-emerald-600">Fature mais.</span>
              </h2>

              <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-5 border border-neutral-200 text-left">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
                    <Clock size={20} className="text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-1">Manda mais</h3>
                  <p className="text-sm text-neutral-600">
                    Proposta em 3 min, não 1 hora. Você envia o dobro por dia.
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200 text-left">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
                    <TrendingUp size={20} className="text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-1">Fecha mais</h3>
                  <p className="text-sm text-neutral-600">
                    Proposta profissional passa confiança. Cliente aprova na hora.
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200 text-left">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
                    <Award size={20} className="text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-1">Cobra mais</h3>
                  <p className="text-sm text-neutral-600">
                    Profissional justifica preço de profissional. Sem pechincha.
                  </p>
                </div>
              </div>

              <p className="text-lg md:text-xl font-semibold text-neutral-900">
                Um serviço a mais por mês já paga o Jardinei{" "}
                <span className="text-emerald-600">10 vezes.</span>
              </p>

              <Link
                to="/checkout?plan=pro"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 mt-6 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-lg shadow-emerald-500/25"
              >
                Começar a Faturar Mais
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        <Suspense fallback={<div className="h-96 bg-neutral-50" />}>
          <TestimonialsSection />
          <PricingSection />
        </Suspense>

        {/* Bloco de garantia */}
        <section className="py-12 md:py-20 bg-white">
          <div className="container mx-auto px-5 sm:px-6">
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

        {/* Urgência temporal - custo da inação (empurrão após ver preço + garantia) */}
        <section className="py-12 md:py-20 bg-neutral-900 relative overflow-hidden">
          {/* Glow verde sutil no fundo */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />

          <div className="container mx-auto px-5 sm:px-6 relative">
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
                Cada dia esperando
              </p>
              <p className="text-lg md:text-2xl font-medium text-white leading-snug mb-6">
                Cada dia que você espera <strong className="text-red-400">= 1 orçamento perdido</strong> pro concorrente que já tá usando proposta profissional.
              </p>

              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <p className="text-3xl md:text-4xl font-bold text-white">30</p>
                  <p className="text-xs text-neutral-400 mt-1">dias parado</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <p className="text-3xl md:text-4xl font-bold text-red-400">R$ 54k</p>
                  <p className="text-xs text-neutral-400 mt-1">no bolso do outro</p>
                </div>
              </div>

              <p className="text-emerald-400 text-base md:text-lg font-medium">
                Começa hoje. Daqui 7 dias sua primeira proposta Jardinei já fechou.
              </p>
            </div>
          </div>
        </section>

        <Suspense fallback={<div className="h-96 bg-neutral-50" />}>
          <FAQSection />
        </Suspense>

        {/* CTA final */}
        <section className="py-12 md:py-24 bg-gradient-to-b from-white to-emerald-50/50">
          <div className="container mx-auto px-5 sm:px-6">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-neutral-900 mb-4">
                Empresas que usam proposta profissional fecham{" "}
                <span className="text-emerald-600">o dobro.</span>
              </h2>
              <p className="text-neutral-600 mb-8 text-base md:text-lg">
                Você decidiu continuar na média — ou quer virar a exceção?
              </p>
              <Link
                to="/checkout?plan=pro"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-xl shadow-emerald-500/25 text-base md:text-lg"
              >
                Acessar o Jardinei Agora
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
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
