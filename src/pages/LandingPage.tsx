import { useEffect, useRef, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProof } from "@/components/landing/SocialProof";
import { useAuth } from "@/contexts/AuthContext";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

// Lazy load seções abaixo do fold para performance
const BenefitsSection = lazy(() => import("@/components/landing/BenefitsSection").then(m => ({ default: m.BenefitsSection })));
const HowItWorksSection = lazy(() => import("@/components/landing/HowItWorksSection").then(m => ({ default: m.HowItWorksSection })));
const ComparisonSection = lazy(() => import("@/components/landing/ComparisonSection").then(m => ({ default: m.ComparisonSection })));
const TestimonialsSection = lazy(() => import("@/components/landing/TestimonialsSection").then(m => ({ default: m.TestimonialsSection })));
const PricingSection = lazy(() => import("@/components/landing/PricingSection").then(m => ({ default: m.PricingSection })));
const FAQSection = lazy(() => import("@/components/landing/FAQSection").then(m => ({ default: m.FAQSection })));
const CTASection = lazy(() => import("@/components/landing/CTASection").then(m => ({ default: m.CTASection })));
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
    <div className="min-h-screen w-full overflow-x-hidden overflow-y-auto">
      <Header />
      <main>
        <HeroSection />
        <SocialProof />
        <Suspense fallback={<div className="h-96 bg-neutral-50" />}>
          <BenefitsSection />
          <HowItWorksSection />
          <ComparisonSection />
          <TestimonialsSection />
          <PricingSection />
          <FAQSection />
          <CTASection />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
