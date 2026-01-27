import { Leaf, Zap, Smartphone, Shield, Bell } from "lucide-react";

export function SocialProof() {
  const stats = [
    { icon: Leaf, value: "800+", label: "plantas" },
    { icon: Zap, value: "1 min", label: "por proposta" },
    { icon: Smartphone, value: "WhatsApp", label: "envio direto" },
    { icon: Bell, value: "Notificacoes", label: "tempo real" },
    { icon: Shield, value: "Aprovacao", label: "digital" },
  ];

  return (
    <section className="py-3 bg-neutral-900 overflow-hidden relative">
      {/* Blur nas bordas */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-neutral-900 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-neutral-900 to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee-infinite">
        {/* Primeiro set */}
        <div className="flex items-center gap-6 flex-shrink-0">
          {stats.map((stat, index) => (
            <div key={`a-${index}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/80 backdrop-blur-sm rounded-full flex-shrink-0 border border-neutral-700/50 mx-3">
              <stat.icon className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-semibold text-sm whitespace-nowrap">{stat.value}</span>
              <span className="text-neutral-400 text-sm whitespace-nowrap">{stat.label}</span>
            </div>
          ))}
        </div>
        {/* Segundo set - cópia exata */}
        <div className="flex items-center gap-6 flex-shrink-0">
          {stats.map((stat, index) => (
            <div key={`b-${index}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800/80 backdrop-blur-sm rounded-full flex-shrink-0 border border-neutral-700/50 mx-3">
              <stat.icon className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-semibold text-sm whitespace-nowrap">{stat.value}</span>
              <span className="text-neutral-400 text-sm whitespace-nowrap">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
