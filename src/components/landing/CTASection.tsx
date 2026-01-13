import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="relative max-w-3xl mx-auto">
          {/* Glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-verde-300/20 to-primary/20 rounded-2xl blur-xl" />

          {/* Card */}
          <div className="relative bg-card rounded-2xl border border-verde-200/80 shadow-lg p-6 md:p-8 text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2 md:mb-3">
              Comece a fechar mais orçamentos <span className="text-gradient">hoje</span>
            </h2>

            <p className="text-sm md:text-base text-muted-foreground mb-5 md:mb-6 max-w-md mx-auto">
              Crie propostas profissionais em minutos e impressione seus clientes.
            </p>

            <Button variant="hero" size="lg" className="w-full sm:w-auto text-sm shadow-md" asChild>
              <Link to="/cadastro">
                Começar Grátis
                <ArrowRight className="ml-2" size={16} />
              </Link>
            </Button>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Check size={14} className="text-primary" />
                Grátis para sempre
              </span>
              <span className="flex items-center gap-1">
                <Check size={14} className="text-primary" />
                Sem cartão
              </span>
              <span className="flex items-center gap-1">
                <Check size={14} className="text-primary" />
                Setup em 2 min
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
