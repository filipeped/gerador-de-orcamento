import { memo } from "react";
import { Sprout, Smartphone, Bell, FileCheck, Palette, BarChart } from "lucide-react";

export const BenefitsSection = memo(function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "Catalogo com 500+ plantas",
      description: "Fotos profissionais de plantas brasileiras. Adicione na proposta em 1 clique.",
    },
    {
      icon: Smartphone,
      title: "Envie por WhatsApp",
      description: "Gere um link bonito e mande direto pro cliente. Abre no celular de forma profissional.",
    },
    {
      icon: Bell,
      title: "Notificacao de visualizacao",
      description: "Saiba quando o cliente abriu sua proposta e faca follow-up no momento certo.",
    },
    {
      icon: FileCheck,
      title: "Assinatura digital",
      description: "Cliente aceita a proposta pelo celular. Sem papel, tudo documentado.",
    },
    {
      icon: Palette,
      title: "Sua marca nas propostas",
      description: "Adicione logo, cores e informacoes. Transmita mais profissionalismo.",
    },
    {
      icon: BarChart,
      title: "Relatorios completos",
      description: "Taxa de conversao, valor medio e desempenho. Decisoes baseadas em dados.",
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
            Tudo para{" "}
            <span className="text-emerald-600">fechar mais orcamentos</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Ferramentas criadas para jardineiros e paisagistas brasileiros.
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
