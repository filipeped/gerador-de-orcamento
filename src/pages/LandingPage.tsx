import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProof } from "@/components/landing/SocialProof";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FAQSection } from "@/components/landing/FAQSection";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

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
      navigate("/dashboard");
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden overflow-y-auto">
      <Header />
      <main>
        <HeroSection />
        <SocialProof />
        <BenefitsSection />
        <HowItWorksSection />
        <ComparisonSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
