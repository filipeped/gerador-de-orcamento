import { memo } from "react";
import { Star } from "lucide-react";

export const TestimonialsSection = memo(function TestimonialsSection() {
  const testimonials = [
    {
      name: "Carlos Oliveira",
      role: "Paisagista",
      location: "São Paulo",
      initials: "CO",
      instagram: "@carlos.jardins",
      headline: "De R$7k/mês pra R$18k/mês em 30 dias",
      text: "Eu fechava 2 serviço por mês chorando. Assinei o Jardinei numa quarta, na sexta fechei 2 serviços de uma vez — R$4.200. No primeiro mês bati R$18.000, antes era R$7k no máximo. O cliente responde DIFERENTE quando chega um link bonito ao invés de texto bagunçado no zap.",
    },
    {
      name: "Ana Ferreira",
      role: "Paisagista",
      location: "Curitiba",
      initials: "AF",
      instagram: "@ana.paisagismo",
      headline: "Recuperou R$14k em 60 dias + aumentou preço 20%",
      text: "Eu era péssima de mexer em computador, juro. Mas é só arrastar e clicar. Em 2 meses já recuperei R$14.000 que eu perderia nos orçamentos que o cliente sumia. Agora aprovam no mesmo dia. Cobrei 20% mais caro e ninguém reclamou — a proposta justifica.",
    },
    {
      name: "João Mendes",
      role: "Dono de floricultura",
      location: "Belo Horizonte",
      initials: "JM",
      instagram: "@mendes.jardins",
      headline: "De 3 fechamentos/mês pra 11",
      text: "Tenho floricultura há 12 anos, achava que proposta era coisa de empresa grande. Bobagem. Comecei a mandar proposta Jardinei até pra cliente de R$500 e a taxa de fechamento triplicou. Mês passado fechei 11 projetos, antes era 3 ou 4. Pago o ano inteiro com 1 projeto.",
    },
  ];

  return (
    <section id="depoimentos" className="py-12 md:py-16 bg-neutral-50">
      <div className="container mx-auto px-5 sm:px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
            Quem usa o Jardinei, <span className="text-emerald-600">fatura mais</span>
          </h2>
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 md:p-7 border border-neutral-200 hover:border-emerald-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="text-amber-400 fill-amber-400 w-4 h-4" />
                ))}
              </div>

              {/* Headline de impacto */}
              <p className="text-sm md:text-base font-bold text-emerald-600 mb-3 leading-snug">
                "{testimonial.headline}"
              </p>

              {/* Text */}
              <p className="text-sm text-neutral-700 leading-relaxed mb-5 flex-1">
                {testimonial.text}
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-neutral-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white font-semibold text-xs shadow-sm">
                  {testimonial.initials}
                </div>
                <div>
                  <p className="font-semibold text-sm text-neutral-900">{testimonial.name}</p>
                  <p className="text-xs text-neutral-500">
                    {testimonial.role} · {testimonial.location}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium">{testimonial.instagram}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
