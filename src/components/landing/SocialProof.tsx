import { Leaf, Zap, Smartphone, Shield, Bell } from "lucide-react";

export function SocialProof() {
  const stats = [
    { icon: Leaf, value: "800+", label: "plantas" },
    { icon: Zap, value: "1 min", label: "por proposta" },
    { icon: Smartphone, value: "WhatsApp", label: "envio direto" },
    { icon: Bell, value: "Notificacoes", label: "tempo real" },
    { icon: Shield, value: "Aprovacao", label: "digital" },
  ];

  const StatBadge = ({ stat, keyPrefix }: { stat: typeof stats[0]; keyPrefix: string }) => (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/80 backdrop-blur-sm rounded-full flex-shrink-0 border border-neutral-700/50 mx-3">
      <stat.icon className="w-4 h-4 text-emerald-400" />
      <span className="text-white font-semibold text-sm whitespace-nowrap">{stat.value}</span>
      <span className="text-neutral-400 text-sm whitespace-nowrap">{stat.label}</span>
    </div>
  );

  return (
    <section className="py-3 bg-neutral-900 overflow-hidden relative">
      {/* Blur nas bordas */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-neutral-900 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-neutral-900 to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee-infinite">
        {/* Triplicar para telas grandes */}
        {[1, 2, 3, 4].map((setNum) => (
          <div key={setNum} className="flex items-center gap-6 flex-shrink-0">
            {stats.map((stat, index) => (
              <StatBadge key={`${setNum}-${index}`} stat={stat} keyPrefix={`${setNum}`} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
