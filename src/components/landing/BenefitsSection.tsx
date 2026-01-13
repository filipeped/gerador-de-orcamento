import { Sprout, Smartphone, Bell, FileCheck, Palette, BarChart } from "lucide-react";

export function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "Catálogo com 500+ plantas brasileiras",
      description: "Escolha plantas com fotos profissionais e adicione na proposta em 1 clique. Tudo categorizado por tipo, luminosidade e porte.",
    },
    {
      icon: Smartphone,
      title: "Envie por WhatsApp instantaneamente",
      description: "Gere um link bonito e mande direto pro cliente sem complicação. Ele abre no celular e já vê tudo profissional.",
    },
    {
      icon: Bell,
      title: "Saiba quando o cliente visualizou",
      description: "Receba notificação quando abrirem sua proposta. Acompanhe o status em tempo real e faça follow-up no momento certo.",
    },
    {
      icon: FileCheck,
      title: "Assinatura digital integrada",
      description: "O cliente aceita a proposta direto pelo celular. Sem papel, sem burocracia. Tudo registrado e documentado.",
    },
    {
      icon: Palette,
      title: "Personalize com sua marca",
      description: "Adicione seu logo, cores e informações. Propostas com a cara do seu negócio transmitem mais profissionalismo.",
    },
    {
      icon: BarChart,
      title: "Relatórios e métricas",
      description: "Acompanhe taxa de conversão, valor médio e desempenho mensal. Tome decisões baseadas em dados reais.",
    },
  ];

  return (
    <section id="funcionalidades" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            Funcionalidades
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6">
            Tudo que você precisa para{" "}
            <span className="text-gradient">fechar mais orçamentos</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Ferramentas criadas especialmente para jardineiros e paisagistas brasileiros.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="card-feature group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-14 h-14 rounded-2xl bg-verde-100 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <benefit.icon className="text-primary" size={28} />
              </div>
              <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
