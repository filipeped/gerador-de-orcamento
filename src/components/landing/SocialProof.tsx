import { Users, FileText, Star, TrendingUp } from "lucide-react";

export function SocialProof() {
  const stats = [
    {
      icon: Users,
      value: "5.247",
      label: "Profissionais ativos",
    },
    {
      icon: FileText,
      value: "R$ 2.8M",
      label: "Em propostas fechadas",
    },
    {
      icon: TrendingUp,
      value: "67%",
      label: "Taxa media de fechamento",
    },
    {
      icon: Star,
      value: "4.9",
      label: "Avaliacao na App Store",
      suffix: "/5",
    },
  ];

  return (
    <section className="py-12 md:py-16 bg-white border-y border-neutral-200/50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-4xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center">
                <stat.icon className="text-neutral-600 w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
                  {stat.value}
                  {stat.suffix && <span className="text-neutral-400 text-sm">{stat.suffix}</span>}
                </p>
                <p className="text-xs text-neutral-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Logos/Trust indicators */}
        <div className="mt-10 pt-8 border-t border-neutral-100">
          <p className="text-center text-xs text-neutral-400 mb-4">
            Usado por profissionais em todo o Brasil
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2">
            {["Sao Paulo", "Rio de Janeiro", "Belo Horizonte", "+120 cidades"].map((city, i) => (
              <span key={i} className="text-xs font-medium text-neutral-400">{city}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
