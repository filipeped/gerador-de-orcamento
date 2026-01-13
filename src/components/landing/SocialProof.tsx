import { Users, FileText, Star } from "lucide-react";

export function SocialProof() {
  const stats = [
    {
      icon: Users,
      value: "5.000+",
      label: "Profissionais ativos",
    },
    {
      icon: FileText,
      value: "12.000+",
      label: "Propostas enviadas",
    },
    {
      icon: Star,
      value: "4.8",
      label: "Avaliação média",
      suffix: "/5",
    },
  ];

  return (
    <section className="py-10 md:py-14 bg-muted/50 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-3 gap-4 md:gap-8 lg:gap-16 max-w-4xl mx-auto">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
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
      </div>
    </section>
  );
}
