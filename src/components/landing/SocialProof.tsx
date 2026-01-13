import { Users, FileText, Star } from "lucide-react";

export function SocialProof() {
  const stats = [
    {
      icon: Users,
      value: "5.000+",
      label: "Profissionais",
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
    },
  ];

  return (
    <section className="py-12 bg-muted border-y border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
          {stats.map((stat, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center shadow-sm">
                <stat.icon className="text-primary" size={24} />
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
