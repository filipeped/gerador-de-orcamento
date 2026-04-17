import { useEffect, useRef, lazy, Suspense } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Check } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProof } from "@/components/landing/SocialProof";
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
        <SocialProof />

        {/* Comparação WhatsApp amador × Jardinei profissional */}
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

        {/* Tela de criar proposta (lado do jardineiro) */}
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

        {/* Dashboard do jardineiro */}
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

        <Suspense fallback={<div className="h-96 bg-neutral-50" />}>
          <TestimonialsSection />
          <PricingSection />
        </Suspense>

        {/* Bloco de garantia */}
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

        <Suspense fallback={<div className="h-96 bg-neutral-50" />}>
          <FAQSection />
        </Suspense>

        {/* CTA final */}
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
                to="/checkout?plan=pro"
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
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
