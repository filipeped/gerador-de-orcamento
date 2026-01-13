import { Star, Quote } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Roberto Almeida",
      role: "Paisagista",
      location: "São Paulo, SP",
      image: "RA",
      rating: 5,
      text: "Antes eu perdia muito orçamento mandando preço por WhatsApp. Agora com as propostas profissionais do JARDINEI, minha taxa de fechamento subiu de 30% para 70%!",
    },
    {
      name: "Ana Carolina",
      role: "Jardineira",
      location: "Curitiba, PR",
      image: "AC",
      rating: 5,
      text: "O catálogo de plantas é incrível! Economizo horas montando propostas. Meus clientes adoram ver as fotos das plantas antes de decidir. Super recomendo!",
    },
    {
      name: "Marcos Santos",
      role: "Empresário - Verde Jardins",
      location: "Belo Horizonte, MG",
      image: "MS",
      rating: 5,
      text: "Profissionalizou completamente meu negócio. A notificação de quando o cliente abre a proposta me ajuda a fazer follow-up na hora certa. Fechei 3 projetos grandes no primeiro mês!",
    },
  ];

  return (
    <section id="depoimentos" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            Depoimentos
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6">
            O que nossos clientes{" "}
            <span className="text-gradient">estão dizendo</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Profissionais de todo o Brasil já transformaram seus negócios com o JARDINEI.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="card-elevated p-6 md:p-8"
            >
              {/* Quote Icon */}
              <div className="mb-6">
                <Quote className="text-verde-200" size={40} />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-accent fill-accent" size={18} />
                ))}
              </div>

              {/* Text */}
              <p className="text-foreground leading-relaxed mb-6">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4 pt-6 border-t border-border">
                <div className="w-12 h-12 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                  {testimonial.image}
                </div>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">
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
