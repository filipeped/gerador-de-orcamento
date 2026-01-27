import { memo } from "react";
import { Star, Quote } from "lucide-react";

export const TestimonialsSection = memo(function TestimonialsSection() {
  const testimonials = [
    {
      name: "Roberto Almeida",
      role: "Paisagista ha 12 anos",
      location: "Sao Paulo, SP",
      initials: "RA",
      rating: 5,
      text: "Antes eu perdia muito orcamento mandando so o preco por WhatsApp. Cliente ficava perdido, nao entendia o servico. Com o JARDINEI, minha taxa de fechamento subiu de 30% para 68%! O cliente ve a proposta bonita, com foto das plantas, e fecha na hora.",
      highlight: "Taxa de fechamento: 30% -> 68%",
    },
    {
      name: "Ana Carolina Dias",
      role: "Jardineira autonoma",
      location: "Curitiba, PR",
      initials: "AC",
      rating: 5,
      text: "O catalogo de plantas e demais! Antes eu gastava horas procurando foto na internet pra mostrar pro cliente. Agora e so clicar e adicionar. Economizo pelo menos 2 horas por proposta. E o cliente adora ver as fotos antes de decidir.",
      highlight: "Economiza 2h por proposta",
    },
    {
      name: "Marcos Santos",
      role: "Dono da Verde Jardins",
      location: "Belo Horizonte, MG",
      initials: "MS",
      rating: 5,
      text: "A notificacao de visualizacao mudou meu jogo. Assim que vejo que o cliente abriu, ja mando um 'oi, viu a proposta?' no WhatsApp. O timing e perfeito! Fechei 3 projetos grandes logo no primeiro mes usando essa estrategia.",
      highlight: "3 projetos grandes no 1o mes",
    },
    {
      name: "Fernanda Lima",
      role: "Paisagista e Designer",
      location: "Rio de Janeiro, RJ",
      initials: "FL",
      rating: 5,
      text: "Meus clientes comentam como as propostas sao profissionais. Uma cliente falou: 'nossa, parece coisa de empresa grande'. Isso transmite confianca e me diferencia dos concorrentes que mandam so textao no WhatsApp.",
      highlight: "Clientes elogiam a apresentacao",
    },
    {
      name: "Jose Antonio",
      role: "Jardineiro ha 8 anos",
      location: "Campinas, SP",
      initials: "JA",
      rating: 5,
      text: "Eu nem sabia mexer direito no computador, mas o JARDINEI e muito facil. Faco tudo pelo celular. Em 5 minutos a proposta ta pronta. Meu filho que me mostrou e agora nao largo mais. Profissionalizou meu trabalho demais.",
      highlight: "Facil de usar no celular",
    },
    {
      name: "Carla Mendonca",
      role: "Microempreendedora",
      location: "Porto Alegre, RS",
      initials: "CM",
      rating: 5,
      text: "Assinatura digital foi o que mais me ajudou. Antes o cliente dizia 'vou pensar' e sumia. Agora ele aceita ali na hora, pelo celular mesmo. E mais compromisso, entende? E fica tudo documentado se precisar depois.",
      highlight: "Cliente aceita na hora",
    },
  ];

  return (
    <section id="depoimentos" className="py-20 md:py-28 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Depoimentos Reais
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Profissionais que{" "}
            <span className="text-emerald-600">transformaram seus negocios</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Veja o que profissionais de todo o Brasil falam sobre o JARDINEI.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-neutral-50 rounded-2xl p-5 border border-neutral-200/80 hover:border-neutral-300 hover:shadow-lg transition-all duration-300"
            >
              {/* Quote Icon */}
              <div className="mb-3">
                <Quote className="text-neutral-200 w-6 h-6" />
              </div>

              {/* Rating */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-amber-400 fill-amber-400 w-3.5 h-3.5" />
                ))}
              </div>

              {/* Highlight Badge */}
              <div className="inline-block bg-emerald-50 text-emerald-600 text-[11px] font-medium px-2.5 py-1 rounded-full mb-3">
                {testimonial.highlight}
              </div>

              {/* Text */}
              <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-neutral-200">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                  {testimonial.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm text-neutral-900 truncate">{testimonial.name}</p>
                  <p className="text-xs text-neutral-500 truncate">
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
});
