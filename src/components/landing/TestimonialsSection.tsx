import { Star, Quote } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Roberto Almeida",
      role: "Paisagista",
      location: "São Paulo, SP",
      image: "RA",
      rating: 5,
      text: "Antes eu perdia muito orçamento mandando preço por WhatsApp. Com o JARDINEI, minha taxa de fechamento subiu de 30% para 70%!",
    },
    {
      name: "Ana Carolina",
      role: "Jardineira",
      location: "Curitiba, PR",
      image: "AC",
      rating: 5,
      text: "O catálogo de plantas é incrível! Economizo horas montando propostas. Meus clientes adoram ver as fotos antes de decidir.",
    },
    {
      name: "Marcos Santos",
      role: "Empresário",
      location: "Belo Horizonte, MG",
      image: "MS",
      rating: 5,
      text: "A notificação de quando o cliente abre a proposta me ajuda a fazer follow-up na hora certa. Fechei 3 projetos grandes no primeiro mês!",
    },
  ];

  return (
    <section id="depoimentos" className="py-16 md:py-24 lg:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Depoimentos
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            O que nossos clientes{" "}
            <span className="text-gradient">estão dizendo</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground">
            Profissionais de todo o Brasil já transformaram seus negócios.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-card rounded-2xl p-5 md:p-6 lg:p-8 border border-border/50 shadow-sm hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
            >
              {/* Quote Icon */}
              <div className="mb-4 md:mb-6">
                <Quote className="text-verde-200" size={32} />
              </div>

              {/* Rating */}
              <div className="flex gap-0.5 md:gap-1 mb-3 md:mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-accent fill-accent" size={16} />
                ))}
              </div>

              {/* Text */}
              <p className="text-sm md:text-base text-foreground leading-relaxed mb-4 md:mb-6">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 md:pt-6 border-t border-border">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold text-sm md:text-base flex-shrink-0">
                  {testimonial.image}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm md:text-base truncate">{testimonial.name}</p>
                  <p className="text-xs md:text-sm text-muted-foreground truncate">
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
