import { Star, Quote } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Roberto Almeida",
      role: "Paisagista há 12 anos",
      location: "São Paulo, SP",
      initials: "RA",
      rating: 5,
      text: "Antes eu perdia muito orçamento mandando só o preço por WhatsApp. Cliente ficava perdido, não entendia o serviço. Com o JARDINEI, minha taxa de fechamento subiu de 30% para 68%! O cliente vê a proposta bonita, com foto das plantas, e fecha na hora.",
      highlight: "Taxa de fechamento: 30% → 68%",
    },
    {
      name: "Ana Carolina Dias",
      role: "Jardineira autônoma",
      location: "Curitiba, PR",
      initials: "AC",
      rating: 5,
      text: "O catálogo de plantas é demais! Antes eu gastava horas procurando foto na internet pra mostrar pro cliente. Agora é só clicar e adicionar. Economizo pelo menos 2 horas por proposta. E o cliente adora ver as fotos antes de decidir.",
      highlight: "Economiza 2h por proposta",
    },
    {
      name: "Marcos Santos",
      role: "Dono da Verde Jardins",
      location: "Belo Horizonte, MG",
      initials: "MS",
      rating: 5,
      text: "A notificação de visualização mudou meu jogo. Assim que vejo que o cliente abriu, já mando um 'oi, viu a proposta?' no WhatsApp. O timing é perfeito! Fechei 3 projetos grandes logo no primeiro mês usando essa estratégia.",
      highlight: "3 projetos grandes no 1º mês",
    },
    {
      name: "Fernanda Lima",
      role: "Paisagista e Designer",
      location: "Rio de Janeiro, RJ",
      initials: "FL",
      rating: 5,
      text: "Meus clientes comentam como as propostas são profissionais. Uma cliente falou: 'nossa, parece coisa de empresa grande'. Isso transmite confiança e me diferencia dos concorrentes que mandam só textão no WhatsApp.",
      highlight: "Clientes elogiam a apresentação",
    },
    {
      name: "José Antônio",
      role: "Jardineiro há 8 anos",
      location: "Campinas, SP",
      initials: "JA",
      rating: 5,
      text: "Eu nem sabia mexer direito no computador, mas o JARDINEI é muito fácil. Faço tudo pelo celular. Em 5 minutos a proposta tá pronta. Meu filho que me mostrou e agora não largo mais. Profissionalizou meu trabalho demais.",
      highlight: "Fácil de usar no celular",
    },
    {
      name: "Carla Mendonça",
      role: "Microempreendedora",
      location: "Porto Alegre, RS",
      initials: "CM",
      rating: 5,
      text: "Assinatura digital foi o que mais me ajudou. Antes o cliente dizia 'vou pensar' e sumia. Agora ele aceita ali na hora, pelo celular mesmo. É mais compromisso, entende? E fica tudo documentado se precisar depois.",
      highlight: "Cliente aceita na hora",
    },
  ];

  return (
    <section id="depoimentos" className="py-16 md:py-24 lg:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Depoimentos Reais
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Jardineiros que{" "}
            <span className="text-gradient">transformaram seus negócios</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Veja o que profissionais de todo o Brasil falam sobre o JARDINEI.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-card rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6 border border-border/50 shadow-sm hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
            >
              {/* Quote Icon */}
              <div className="mb-3 sm:mb-4">
                <Quote className="text-verde-200 w-5 h-5 sm:w-7 sm:h-7" />
              </div>

              {/* Rating */}
              <div className="flex gap-0.5 mb-2 sm:mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-accent fill-accent w-3 h-3 sm:w-3.5 sm:h-3.5" />
                ))}
              </div>

              {/* Highlight Badge */}
              <div className="inline-block bg-verde-100 text-primary text-[10px] sm:text-xs font-medium px-2 sm:px-3 py-0.5 sm:py-1 rounded-full mb-2 sm:mb-3">
                {testimonial.highlight}
              </div>

              {/* Text */}
              <p className="text-xs sm:text-sm text-foreground leading-relaxed mb-3 sm:mb-4">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-border">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold text-xs sm:text-sm flex-shrink-0">
                  {testimonial.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-xs sm:text-sm truncate">{testimonial.name}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    {testimonial.role} • {testimonial.location}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
