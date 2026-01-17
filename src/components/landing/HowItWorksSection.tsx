import { Link } from "react-router-dom";
import { UserPlus, FileEdit, Send, CheckCircle, ArrowRight } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      icon: UserPlus,
      title: "Crie sua conta gratis",
      description: "Em menos de 2 minutos. Sem cartao de credito, sem compromisso.",
    },
    {
      number: "02",
      icon: FileEdit,
      title: "Monte sua proposta",
      description: "Use nossos templates prontos e adicione plantas do catalogo com fotos profissionais.",
    },
    {
      number: "03",
      icon: Send,
      title: "Envie pelo WhatsApp",
      description: "Gere um link bonito e mande direto pro cliente. Receba notificacao quando ele abrir.",
    },
    {
      number: "04",
      icon: CheckCircle,
      title: "Feche o orcamento",
      description: "Cliente aceita com assinatura digital. Voce acompanha tudo pelo dashboard.",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Como Funciona
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Do cadastro ao fechamento em{" "}
            <span className="text-emerald-600">4 passos simples</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Comece a criar propostas profissionais em minutos, nao em horas.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-full h-0.5 bg-gradient-to-r from-emerald-200 to-transparent" />
              )}

              <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-200/80 hover:border-neutral-300 hover:shadow-lg transition-all duration-300 relative z-10">
                {/* Step number */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-semibold text-neutral-200">{step.number}</span>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <step.icon className="text-emerald-600 w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-neutral-900 mb-2">{step.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/cadastro"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-full transition-colors shadow-lg shadow-emerald-500/20"
          >
            Comecar Agora - E Gratis
            <ArrowRight size={18} />
          </Link>
          <p className="text-sm text-neutral-400 mt-4">
            Leva menos de 2 minutos para criar sua conta
          </p>
        </div>
      </div>
    </section>
  );
}
