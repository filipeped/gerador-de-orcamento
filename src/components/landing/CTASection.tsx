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
          <div className="relative bg-gradient-to-br from-primary to-secondary rounded-3xl shadow-2xl p-8 md:p-12 text-center text-primary-foreground overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

            {/* Content */}
            <div className="relative z-10">
              {/* Urgency badge */}
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Zap size={16} className="text-accent" />
                Oferta por tempo limitado: Primeiro mês grátis no plano Essencial
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4">
                Pare de perder orçamentos
              </h2>

              <p className="text-lg md:text-xl text-verde-100 mb-8 max-w-2xl mx-auto">
                Jardineiros que usam o JARDINEI fecham <strong className="text-white">67% mais orçamentos</strong>.
                Comece grátis e veja a diferença nas suas vendas.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button variant="heroWhite" size="xl" className="shadow-xl" asChild>
                  <Link to="/cadastro">
                    Criar Minha Conta Grátis
                    <ArrowRight className="ml-2" size={20} />
                  </Link>
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-verde-100">
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-accent" />
                  Grátis para sempre no plano básico
                </span>
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-accent" />
                  Sem cartão de crédito
                </span>
                <span className="flex items-center gap-2">
                  <Clock size={16} className="text-accent" />
                  Setup em 2 minutos
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
