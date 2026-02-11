import { memo } from "react";
import { Sprout, Send, Bell, CheckCircle2 } from "lucide-react";

export const BenefitsSection = memo(function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "Nunca mais perca tempo procurando foto de planta",
      description: "Catalogo com mais de 800 plantas prontas pra usar",
    },
    {
      icon: Send,
      title: "Cliente recebe e aprova pelo celular",
      description: "Envie o link, cliente abre no celular e aprova. Sem app, sem complicacao",
    },
    {
      icon: Bell,
      title: "Saiba a hora certa de ligar pro cliente",
      description: "Receba notificacao quando o cliente abrir sua proposta. Ligue na hora certa",
    },
    {
      icon: CheckCircle2,
      title: "Feche o servico sem ir ate o cliente",
      description: "Cliente aprova com um clique. Voce economiza tempo e combustivel",
    },
  ];

  return (
    <section id="funcionalidades" className="py-10 md:py-14 bg-neutral-900">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-6 md:gap-10 lg:gap-16">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                <benefit.icon className="text-white w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{benefit.title}</h3>
                <p className="text-xs text-neutral-400">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
