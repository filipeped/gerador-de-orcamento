import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="relative max-w-4xl mx-auto">
          {/* Glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-verde-300/20 to-primary/20 rounded-3xl blur-xl" />

          {/* Card */}
          <div className="relative bg-gradient-to-br from-primary to-secondary rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 md:p-12 text-center text-primary-foreground overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 sm:w-64 sm:h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 sm:w-64 sm:h-64 bg-white/5 rounded-full blur-3xl" />

            {/* Content */}
            <div className="relative z-10">
              {/* Urgency badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/20 backdrop-blur-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
                <Zap size={14} className="text-accent sm:hidden" />
                <Zap size={16} className="text-accent hidden sm:block" />
                <span className="text-center">Oferta por tempo limitado: Primeiro mês grátis</span>
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-display font-bold mb-3 sm:mb-4">
                Pare de perder orçamentos
              </h2>

              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-verde-100 mb-5 sm:mb-8 max-w-2xl mx-auto">
                Jardineiros que usam o JARDINEI fecham <strong className="text-white">67% mais orçamentos</strong>.
                Comece grátis e veja a diferença.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-5 sm:mb-8">
                <Button variant="heroWhite" size="xl" className="shadow-xl text-sm sm:text-base" asChild>
                  <Link to="/cadastro">
                    Criar Minha Conta Grátis
                    <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5" />
                  </Link>
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-6 text-xs sm:text-sm text-verde-100">
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <Check size={14} className="text-accent" />
                  Grátis para sempre
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <Check size={14} className="text-accent" />
                  Sem cartão
                </span>
                <span className="flex items-center gap-1.5 sm:gap-2">
                  <Clock size={14} className="text-accent" />
                  2 min setup
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
