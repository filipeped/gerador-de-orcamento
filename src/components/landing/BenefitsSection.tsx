import { memo } from "react";
import { Sprout, Send, Bell, CheckCircle2 } from "lucide-react";

export const BenefitsSection = memo(function BenefitsSection() {
  const benefits = [
    {
      icon: Sprout,
      title: "800+ plantas com foto",
      description: "Não precisa mais procurar no Google",
    },
    {
      icon: Send,
      title: "Envio por WhatsApp",
      description: "Cliente abre na hora",
    },
    {
      icon: Bell,
      title: "Saiba quando abriu",
      description: "Ligue na hora certa",
    },
    {
      icon: CheckCircle2,
      title: "Aprovação digital",
      description: "Fecha sem você ir lá",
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
