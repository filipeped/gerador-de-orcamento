import { memo } from "react";
import { Sprout, Smartphone, Bell, FileCheck, Palette, BarChart } from "lucide-react";

export const BenefitsSection = memo(function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "Catalogo de plantas",
      description: "800+ especies brasileiras com fotos. Adicione na proposta em um clique.",
    },
    {
      icon: Smartphone,
      title: "Envio por WhatsApp",
      description: "Gere um link e envie direto. Abre no celular do cliente sem instalar nada.",
    },
    {
      icon: Bell,
      title: "Notificacoes",
      description: "Saiba quando o cliente abriu sua proposta. Acompanhe o status em tempo real.",
    },
    {
      icon: FileCheck,
      title: "Aprovacao digital",
      description: "Cliente aceita a proposta pelo celular. Documentado automaticamente.",
    },
    {
      icon: Palette,
      title: "Personalizacao",
      description: "Adicione sua logo e informacoes de contato em todas as propostas.",
    },
    {
      icon: BarChart,
      title: "Relatorios",
      description: "Acompanhe taxa de conversao, valor medio e desempenho das propostas.",
    },
  ];

  return (
    <section id="funcionalidades" className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Funcionalidades
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Tudo que voce precisa{" "}
            <span className="text-emerald-600">em um lugar</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Ferramentas para criar, enviar e gerenciar propostas de jardinagem.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 border border-neutral-200/80 hover:border-neutral-300 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <benefit.icon className="text-emerald-600 w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">{benefit.title}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
