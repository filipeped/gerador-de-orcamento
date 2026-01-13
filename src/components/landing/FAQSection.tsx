import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FAQSection() {
  const faqs = [
    {
      question: "Preciso pagar para começar?",
      answer: "Não! O plano grátis permite criar até 5 propostas por mês sem nenhum custo. Você só faz upgrade quando precisar de mais propostas ou funcionalidades avançadas.",
    },
    {
      question: "Como envio a proposta pro cliente?",
      answer: "Após criar a proposta, você gera um link exclusivo com um clique. Esse link pode ser enviado por WhatsApp, e-mail ou qualquer outro meio. O cliente visualiza tudo no celular de forma profissional.",
    },
    {
      question: "Funciona no celular?",
      answer: "Sim! O JARDINEI foi desenvolvido pensando em quem trabalha no campo. A interface funciona perfeitamente no celular, permitindo criar e enviar propostas de qualquer lugar.",
    },
    {
      question: "Posso cancelar a qualquer momento?",
      answer: "Sim, você pode cancelar quando quiser, sem multa ou burocracia. Seu acesso continua até o fim do período já pago.",
    },
    {
      question: "Tem contrato de fidelidade?",
      answer: "Não temos contrato de fidelidade. Se escolher o plano anual, você economiza 20%, mas pode optar pelo mensal se preferir mais flexibilidade.",
    },
    {
      question: "Como funciona a assinatura digital?",
      answer: "O cliente pode aceitar a proposta diretamente pelo celular. Ele confirma o nome, aceita os termos e tudo fica documentado. Você recebe notificação quando isso acontece.",
    },
    {
      question: "Posso personalizar as propostas com minha marca?",
      answer: "Sim! Nos planos pagos você pode adicionar seu logo, escolher cores e personalizar o visual das propostas para transmitir mais profissionalismo.",
    },
    {
      question: "E se eu tiver dúvidas ou problemas?",
      answer: "Temos suporte por WhatsApp e e-mail. No plano Pro, você tem atendimento prioritário. Também disponibilizamos tutoriais em vídeo para ajudar você a usar todas as funcionalidades.",
    },
  ];

  return (
    <section className="py-16 md:py-24 lg:py-32">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 md:mb-12">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Perguntas{" "}
            <span className="text-gradient">frequentes</span>
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3 md:space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card border border-border rounded-xl px-4 md:px-6 data-[state=open]:shadow-md transition-shadow"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-4 md:py-5 text-sm md:text-base">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 md:pb-5 text-sm md:text-base">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
