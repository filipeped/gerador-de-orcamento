import { Leaf, Zap, TrendingUp, Star, DollarSign } from "lucide-react";

export function SocialProof() {
  // Stats focados em RESULTADO (dinheiro/prova), não features
  const stats = [
    { icon: DollarSign, value: "+R$2M", label: "em propostas aprovadas" },
    { icon: TrendingUp, value: "45%", label: "taxa de fechamento" },
    { icon: Zap, value: "500+", label: "empresas ativas" },
    { icon: Leaf, value: "800+", label: "plantas no catálogo" },
    { icon: Star, value: "4.9/5", label: "avaliação média" },
  ];

  const StatBadge = ({ stat }: { stat: typeof stats[0] }) => (
    <div className="flex items-center gap-2 px-4 py-2 bg-neutral-800/80 backdrop-blur-sm rounded-full flex-shrink-0 border border-neutral-700/50 mx-3">
      <stat.icon className="w-4 h-4 text-emerald-400" />
      <span className="text-white font-bold text-sm whitespace-nowrap">{stat.value}</span>
      <span className="text-neutral-400 text-sm whitespace-nowrap">{stat.label}</span>
    </div>
  );

  return (
    <section className="py-4 bg-neutral-900 overflow-hidden relative">
      {/* Blur lateral mais amplo */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-neutral-900 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-neutral-900 to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee-infinite">
        {[1, 2, 3, 4].map((setNum) => (
          <div key={setNum} className="flex items-center gap-6 flex-shrink-0">
            {stats.map((stat, index) => (
              <StatBadge key={`${setNum}-${index}`} stat={stat} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
