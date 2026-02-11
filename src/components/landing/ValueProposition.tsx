const values = [
  {
    icon: '🧮',
    title: 'Calculadoras Profissionais',
    description: 'Calcule quantidade de plantas, orçamentos, área de cobertura e muito mais com precisão profissional.',
    color: 'amber',
  },
  {
    icon: '🌿',
    title: 'Guia de 500+ Plantas',
    description: 'Acesso completo ao nosso catálogo com informações detalhadas de cultivo, cuidados e dicas.',
    color: 'green',
  },
  {
    icon: '📚',
    title: 'Cursos Práticos',
    description: 'Aprenda técnicas profissionais com quem tem mais de 10 anos de experiência no mercado.',
    color: 'blue',
  },
  {
    icon: '👥',
    title: 'Comunidade Ativa',
    description: 'Conecte-se com outros profissionais, tire dúvidas e compartilhe experiências.',
    color: 'purple',
  },
];

const colorClasses = {
  amber: {
    bg: 'bg-amber-100',
    icon: 'bg-amber-500',
    border: 'border-amber-200',
    hover: 'hover:border-amber-400',
  },
  green: {
    bg: 'bg-green-100',
    icon: 'bg-green-500',
    border: 'border-green-200',
    hover: 'hover:border-green-400',
  },
  blue: {
    bg: 'bg-blue-100',
    icon: 'bg-blue-500',
    border: 'border-blue-200',
    hover: 'hover:border-blue-400',
  },
  purple: {
    bg: 'bg-purple-100',
    icon: 'bg-purple-500',
    border: 'border-purple-200',
    hover: 'hover:border-purple-400',
  },
};

export function ValueProposition() {
  return (
    <section id="beneficios" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-4">
            Por que o Jardinei?
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Tudo que você precisa em um só lugar
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Ferramentas práticas e conhecimento especializado para você crescer como profissional.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, index) => {
            const colors = colorClasses[value.color as keyof typeof colorClasses];
            return (
              <div
                key={index}
                className={`group relative p-6 rounded-2xl border-2 ${colors.border} ${colors.hover} transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              >
                <div className={`w-14 h-14 ${colors.bg} rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {value.title}
                </h3>
                <p className="text-gray-600">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { number: '1.400+', label: 'Profissionais ativos' },
            { number: '500+', label: 'Plantas catalogadas' },
            { number: '50+', label: 'Calculadoras' },
            { number: '10+', label: 'Anos de experiência' },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <p className="text-4xl font-bold text-green-600">{stat.number}</p>
              <p className="text-gray-600 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
