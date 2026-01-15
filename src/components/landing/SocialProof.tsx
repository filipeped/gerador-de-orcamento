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
      label: "Taxa média de fechamento",
    },
    {
      icon: Star,
      value: "4.9",
      label: "Avaliação na App Store",
      suffix: "/5",
    },
  ];

  return (
    <section className="py-8 sm:py-10 md:py-14 bg-muted/50 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center gap-2 sm:gap-3 text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-lg sm:rounded-xl bg-verde-100 flex items-center justify-center shadow-sm flex-shrink-0">
                <stat.icon className="text-primary w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                  {stat.value}
                  {stat.suffix && <span className="text-muted-foreground text-xs sm:text-sm md:text-base">{stat.suffix}</span>}
                </p>
                <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Logos/Trust indicators */}
        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-border/50">
          <p className="text-center text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
            Usado por profissionais em todo o Brasil
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 sm:gap-x-6 md:gap-8 opacity-60">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">São Paulo</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">Rio de Janeiro</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">Belo Horizonte</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground hidden sm:inline">Curitiba</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground hidden sm:inline">Porto Alegre</span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">+120 cidades</span>
          </div>
        </div>
      </div>
    </section>
  );
}
