import { Link } from "react-router-dom";
import { UserPlus, FileEdit, Send, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      icon: UserPlus,
      title: "Crie sua conta grátis",
      description: "Em menos de 2 minutos. Sem cartão de crédito, sem compromisso.",
    },
    {
      number: "02",
      icon: FileEdit,
      title: "Monte sua proposta",
      description: "Use nossos templates prontos e adicione plantas do catálogo com fotos profissionais.",
    },
    {
      number: "03",
      icon: Send,
      title: "Envie pelo WhatsApp",
      description: "Gere um link bonito e mande direto pro cliente. Receba notificação quando ele abrir.",
    },
    {
      number: "04",
      icon: CheckCircle,
      title: "Feche o orçamento",
      description: "Cliente aceita com assinatura digital. Você acompanha tudo pelo dashboard.",
    },
  ];

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Como Funciona
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Do cadastro ao fechamento em{" "}
            <span className="text-gradient">4 passos simples</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Comece a criar propostas profissionais em minutos, não em horas.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8 mb-8 sm:mb-10 md:mb-12">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-verde-300 to-transparent" />
              )}

              <div className="bg-card rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 border border-border/50 hover:border-verde-200 hover:shadow-card-hover transition-all duration-300 relative z-10">
                {/* Step number */}
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-verde-200">{step.number}</span>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-verde-100 flex items-center justify-center">
                    <step.icon className="text-primary w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold mb-1.5 sm:mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button variant="hero" size="xl" className="shadow-lg" asChild>
            <Link to="/cadastro">
              Começar Agora - É Grátis
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Leva menos de 2 minutos para criar sua conta
          </p>
        </div>
      </div>
    </section>
  );
}
