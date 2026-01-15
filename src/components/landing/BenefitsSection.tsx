import { Sprout, Smartphone, Bell, FileCheck, Palette, BarChart } from "lucide-react";

export function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "Catálogo com 500+ plantas",
      description: "Fotos profissionais de plantas brasileiras. Adicione na proposta em 1 clique.",
      color: "bg-verde-100",
    },
    {
      icon: Smartphone,
      title: "Envie por WhatsApp",
      description: "Gere um link bonito e mande direto pro cliente. Abre no celular de forma profissional.",
      color: "bg-verde-100",
    },
    {
      icon: Bell,
      title: "Notificação de visualização",
      description: "Saiba quando o cliente abriu sua proposta e faça follow-up no momento certo.",
      color: "bg-verde-100",
    },
    {
      icon: FileCheck,
      title: "Assinatura digital",
      description: "Cliente aceita a proposta pelo celular. Sem papel, tudo documentado.",
      color: "bg-verde-100",
    },
    {
      icon: Palette,
      title: "Sua marca nas propostas",
      description: "Adicione logo, cores e informações. Transmita mais profissionalismo.",
      color: "bg-verde-100",
    },
    {
      icon: BarChart,
      title: "Relatórios completos",
      description: "Taxa de conversão, valor médio e desempenho. Decisões baseadas em dados.",
      color: "bg-verde-100",
    },
  ];

  return (
    <section id="funcionalidades" className="py-16 md:py-24 lg:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Funcionalidades
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Tudo para{" "}
            <span className="text-gradient">fechar mais orçamentos</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Ferramentas criadas para jardineiros e paisagistas brasileiros.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="bg-card rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 border border-border/50 hover:border-verde-200 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-lg sm:rounded-xl ${benefit.color} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <benefit.icon className="text-primary w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base sm:text-lg md:text-xl font-bold mb-1.5 sm:mb-2">{benefit.title}</h3>
              <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
