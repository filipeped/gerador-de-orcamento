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
    <section className="py-10 md:py-14 bg-muted/50 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-verde-100 flex items-center justify-center shadow-sm flex-shrink-0">
                <stat.icon className="text-primary" size={24} />
              </div>
              <div>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
                  {stat.value}
                  {stat.suffix && <span className="text-muted-foreground text-base">{stat.suffix}</span>}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Logos/Trust indicators */}
        <div className="mt-8 pt-8 border-t border-border/50">
          <p className="text-center text-sm text-muted-foreground mb-4">
            Usado por profissionais em todo o Brasil
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            <span className="text-sm font-medium text-muted-foreground">São Paulo</span>
            <span className="text-sm font-medium text-muted-foreground">Rio de Janeiro</span>
            <span className="text-sm font-medium text-muted-foreground">Belo Horizonte</span>
            <span className="text-sm font-medium text-muted-foreground">Curitiba</span>
            <span className="text-sm font-medium text-muted-foreground">Porto Alegre</span>
            <span className="text-sm font-medium text-muted-foreground">+120 cidades</span>
          </div>
        </div>
      </div>
    </section>
  );
}
