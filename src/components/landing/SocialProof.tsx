const testimonials = [
  {
    name: 'Carlos Mendes',
    role: 'Jardineiro Profissional',
    location: 'São Paulo, SP',
    image: null,
    text: 'As calculadoras do Jardinei economizam horas do meu trabalho. Antes eu fazia tudo na mão, agora é tudo automático e preciso.',
    rating: 5,
  },
  {
    name: 'Ana Paula Ribeiro',
    role: 'Paisagista',
    location: 'Rio de Janeiro, RJ',
    image: null,
    text: 'O guia de plantas é incrível! Tenho todas as informações que preciso na palma da mão quando estou com clientes.',
    rating: 5,
  },
  {
    name: 'Roberto Silva',
    role: 'Florista',
    location: 'Belo Horizonte, MG',
    image: null,
    text: 'A comunidade me ajudou muito quando estava começando. Hoje, ajudo outros iniciantes. É uma troca muito valiosa.',
    rating: 5,
  },
];

const logos = [
  'Digital Paisagismo',
  'Verde & Vida',
  'Jardins do Brasil',
  'Flora Design',
  'EcoPaisagem',
];

export function SocialProof() {
  return (
    <section id="depoimentos" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-medium mb-4">
            O que dizem sobre nós
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Histórias de quem já faz parte
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Profissionais de todo o Brasil usando o Jardinei para crescer.
          </p>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300"
            >
              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* Quote */}
              <p className="text-gray-700 mb-6 italic">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  {testimonial.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role} • {testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="border-t border-gray-200 pt-12">
          <p className="text-center text-gray-500 mb-8">Criado pela equipe que atende:</p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            {logos.map((logo, index) => (
              <div
                key={index}
                className="px-6 py-3 bg-white rounded-lg shadow-sm text-gray-700 font-semibold"
              >
                {logo}
              </div>
            ))}
          </div>
        </div>

        {/* Main credential */}
        <div className="mt-12 bg-green-600 rounded-2xl p-8 text-center text-white">
          <p className="text-lg opacity-90 mb-2">Desenvolvido por</p>
          <p className="text-3xl font-bold mb-2">Digital Paisagismo</p>
          <p className="text-lg opacity-90">
            +10 anos de experiência • 1.400+ clientes atendidos • Santa Catarina, Brasil
          </p>
        </div>
      </div>
    </section>
  );
}
