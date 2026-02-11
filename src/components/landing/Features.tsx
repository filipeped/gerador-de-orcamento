import { Button } from '../common/Button';

const features = [
  {
    category: 'Calculadoras',
    icon: '🧮',
    items: [
      'Quantidade de plantas por área',
      'Orçamento de projetos',
      'Consumo de água',
      'Área de cobertura',
      'Espaçamento ideal',
    ],
    color: 'amber',
    soon: false,
  },
  {
    category: 'Guia de Plantas',
    icon: '🌿',
    items: [
      '500+ espécies catalogadas',
      'Fichas técnicas completas',
      'Dicas de cultivo',
      'Pragas e doenças',
      'Combinações recomendadas',
    ],
    color: 'green',
    soon: false,
  },
  {
    category: 'Cursos',
    icon: '📚',
    items: [
      'Paisagismo básico ao avançado',
      'Técnicas de poda',
      'Irrigação eficiente',
      'Gestão de negócio',
      'Certificados inclusos',
    ],
    color: 'blue',
    soon: true,
  },
  {
    category: 'Comunidade',
    icon: '👥',
    items: [
      'Fórum de discussão',
      'Grupos regionais',
      'Mentoria entre membros',
      'Eventos online',
      'Networking',
    ],
    color: 'purple',
    soon: true,
  },
];

const colorClasses = {
  amber: 'from-amber-500 to-amber-600',
  green: 'from-green-500 to-green-600',
  blue: 'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
};

export function Features() {
  return (
    <section id="funcionalidades" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-4">
            Funcionalidades
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Ferramentas que você vai usar todo dia
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Desenvolvidas por profissionais, para profissionais.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="relative bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              {/* Header */}
              <div className={`bg-gradient-to-r ${colorClasses[feature.color as keyof typeof colorClasses]} p-6 text-white`}>
                <span className="text-4xl">{feature.icon}</span>
                <h3 className="text-xl font-bold mt-3">{feature.category}</h3>
                {feature.soon && (
                  <span className="inline-block mt-2 px-2 py-1 bg-white/20 rounded text-xs font-medium">
                    Em breve
                  </span>
                )}
              </div>

              {/* Items */}
              <div className="p-6">
                <ul className="space-y-3">
                  {feature.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button size="lg" onClick={() => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' })}>
            Começar gratuitamente
          </Button>
          <p className="text-gray-500 mt-3 text-sm">Sem cartão de crédito • Acesso imediato</p>
        </div>
      </div>
    </section>
  );
}
