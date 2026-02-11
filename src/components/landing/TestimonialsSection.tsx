import { memo } from "react";
import { Star } from "lucide-react";

export const TestimonialsSection = memo(function TestimonialsSection() {
  const testimonials = [
    {
      name: "Carlos Oliveira",
      role: "Jardineiro Paisagista",
      location: "Sao Paulo",
      initials: "CO",
      instagram: "@carlos.jardins",
      text: "Antes eu mandava orcamento por texto no WhatsApp e o cliente sumia. Com o Jardinei, minha taxa de aprovacao foi de 30% pra quase 80%. Fecho 3x mais servicos por mes e meu faturamento dobrou.",
    },
    {
      name: "Ana Ferreira",
      role: "Paisagista",
      location: "Curitiba",
      initials: "AF",
      instagram: "@ana.paisagismo",
      text: "No primeiro mes ja recuperei o investimento. Fechei 4 servicos extras so porque a proposta era profissional com fotos das plantas. Cliente confia mais e aceita pagar o preco justo sem pechinchar.",
    },
    {
      name: "Joao Mendes",
      role: "Jardineiro",
      location: "Belo Horizonte",
      initials: "JM",
      instagram: "@mendes.jardins",
      text: "Eu gastava 40 minutos montando cada orcamento no papel. Agora faco em 5 minutos e o resultado fica 10x melhor. Meus clientes falam que pareco uma empresa grande. Isso me permitiu cobrar 30% mais caro.",
    },
  ];

  return (
    <section id="depoimentos" className="py-12 md:py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
            Quem usa, <span className="text-emerald-600">fecha mais</span>
          </h2>
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-5 border border-neutral-200"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="text-amber-400 fill-amber-400 w-4 h-4" />
                ))}
              </div>

              {/* Text */}
              <p className="text-sm text-neutral-600 leading-relaxed mb-4">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center text-white font-medium text-xs">
                  {testimonial.initials}
                </div>
                <div>
                  <p className="font-medium text-sm text-neutral-900">{testimonial.name}</p>
                  <p className="text-xs text-neutral-500">
                    {testimonial.role} • {testimonial.location}
                  </p>
                  <p className="text-xs text-emerald-600">{testimonial.instagram}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
