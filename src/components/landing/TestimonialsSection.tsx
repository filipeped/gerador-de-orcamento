import { memo } from "react";
import { Star } from "lucide-react";

export const TestimonialsSection = memo(function TestimonialsSection() {
  const testimonials = [
    {
      name: "Roberto A.",
      role: "Paisagista",
      location: "Sao Paulo",
      initials: "RA",
      instagram: "@roberto.paisagismo",
      text: "Cliente viu a proposta bonita com foto das plantas e fechou na hora. Antes mandava so preco no WhatsApp e perdia muito orcamento.",
    },
    {
      name: "Ana C.",
      role: "Jardineira",
      location: "Curitiba",
      initials: "AC",
      instagram: "@ana.jardineira",
      text: "O catalogo de plantas me economiza tempo. Antes ficava procurando foto na internet. Agora clico e ja adiciono.",
    },
    {
      name: "Marcos S.",
      role: "Verde Jardins",
      location: "BH",
      initials: "MS",
      instagram: "@verdejardins.bh",
      text: "Quando vejo que o cliente abriu a proposta, ja mando mensagem. O timing certo pra fechar.",
    },
  ];

  return (
    <section id="depoimentos" className="py-12 md:py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
            Quem usa, <span className="text-emerald-600">recomenda</span>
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
