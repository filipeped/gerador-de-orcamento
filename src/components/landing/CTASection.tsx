import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="section-verde py-20 md:py-32 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-40 h-40 border-2 border-primary-foreground rounded-full" />
        <div className="absolute bottom-10 right-10 w-60 h-60 border-2 border-primary-foreground rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border-2 border-primary-foreground rounded-full" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-foreground/10 rounded-2xl mb-8">
            <span className="text-4xl">🚀</span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-primary-foreground mb-6">
            Pronto para fechar mais orçamentos?
          </h2>
          
          <p className="text-lg md:text-xl text-verde-200 mb-10 max-w-xl mx-auto">
            Junte-se a mais de 5.000 profissionais que já estão impressionando seus clientes.
          </p>

          <Button variant="heroWhite" size="xl" asChild>
            <Link to="/cadastro">
              Criar Minha Conta Grátis
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </Button>

          <p className="text-verde-200/80 text-sm mt-6">
            Grátis para sempre • Sem cartão de crédito • Setup em 2 minutos
          </p>
        </div>
      </div>
    </section>
  );
}
