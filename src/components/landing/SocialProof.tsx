import { Leaf, Clock, Smartphone, Shield } from "lucide-react";

export function SocialProof() {
  const stats = [
    {
      icon: Leaf,
      value: "800+",
      label: "Plantas no catalogo",
    },
    {
      icon: Clock,
      value: "1 min",
      label: "Pra criar proposta",
    },
    {
      icon: Smartphone,
      value: "100%",
      label: "Funciona no celular",
    },
    {
      icon: Shield,
      value: "7 dias",
      label: "Garantia de reembolso",
    },
  ];

  return (
    <section className="py-12 md:py-16 bg-white border-y border-neutral-200/50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-4xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <stat.icon className="text-emerald-600 w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
                  {stat.value}
                </p>
                <p className="text-xs text-neutral-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
