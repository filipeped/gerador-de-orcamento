import { useState } from 'react';

const faqs = [
  {
    question: 'O Jardinei é gratuito?',
    answer: 'Sim! Você pode começar gratuitamente e ter acesso a várias ferramentas e conteúdos. Oferecemos também planos pagos com funcionalidades avançadas para quem quer ir além.',
  },
  {
    question: 'Preciso ter experiência para usar?',
    answer: 'Não! O Jardinei foi feito tanto para iniciantes quanto para profissionais experientes. Nossos conteúdos vão do básico ao avançado, e nossas ferramentas são intuitivas.',
  },
  {
    question: 'Como funcionam as calculadoras?',
    answer: 'Nossas calculadoras foram desenvolvidas com base em anos de experiência prática. Basta inserir os dados do seu projeto (área, tipo de planta, etc.) e você recebe cálculos precisos instantaneamente.',
  },
  {
    question: 'Posso usar no celular?',
    answer: 'Sim! A plataforma é 100% responsiva e funciona perfeitamente em qualquer dispositivo. Você pode usar no campo, com o cliente, ou onde preferir.',
  },
  {
    question: 'Como funciona a comunidade?',
    answer: 'Nossa comunidade é um espaço para profissionais trocarem experiências, tirarem dúvidas e fazerem networking. Temos fóruns, grupos regionais e eventos online regulares.',
  },
  {
    question: 'Vocês oferecem suporte?',
    answer: 'Sim! Oferecemos suporte por e-mail para todos os usuários. Membros premium também têm acesso a suporte prioritário via WhatsApp.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-4">
            Dúvidas frequentes
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Perguntas e respostas
          </h2>
          <p className="text-xl text-gray-600">
            Tudo que você precisa saber para começar.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                aria-expanded={openIndex === index}
              >
                <span className="font-semibold text-gray-900 pr-4">{faq.question}</span>
                <svg
                  className={`w-5 h-5 text-gray-500 transition-transform duration-200 flex-shrink-0 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div
                className={`overflow-hidden transition-all duration-200 ${
                  openIndex === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-6 pb-5 text-gray-600">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">
            Ainda tem dúvidas? Estamos aqui para ajudar!
          </p>
          <a
            href="mailto:contato@jardinei.com"
            className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            contato@jardinei.com
          </a>
        </div>
      </div>
    </section>
  );
}
