import { useEffect } from 'react';
import { Hero } from '../components/landing/Hero';
import { ValueProposition } from '../components/landing/ValueProposition';
import { SocialProof } from '../components/landing/SocialProof';
import { Features } from '../components/landing/Features';
import { LeadCapture } from '../components/landing/LeadCapture';
import { FAQ } from '../components/landing/FAQ';
import { Footer } from '../components/landing/Footer';

function LandingPage() {
  useEffect(() => {
    // Set page title
    document.title = 'Jardinei - Plataforma completa para profissionais de plantas';
    
    // Set meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 
        'Ferramentas, conhecimento e comunidade para jardineiros, paisagistas e floristas. Calculadoras profissionais, guia de 500+ plantas e muito mais.'
      );
    }
  }, []);

  return (
    <main className="min-h-screen">
      {/* Hero with main CTA */}
      <section id="hero">
        <Hero />
      </section>

      {/* Value proposition - benefits */}
      <ValueProposition />

      {/* Social proof - testimonials */}
      <SocialProof />

      {/* Features - what's included */}
      <Features />

      {/* Secondary lead capture */}
      <LeadCapture />

      {/* FAQ */}
      <FAQ />

      {/* Footer */}
      <Footer />
    </main>
  );
}

export default LandingPage;
