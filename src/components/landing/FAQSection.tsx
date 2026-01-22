import { memo } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const FAQSection = memo(function FAQSection() {
  const faqs = [
    {
      question: "Preciso pagar para comecar?",
      answer: "Nao! O plano gratis permite criar ate 5 propostas por mes sem nenhum custo. Voce so faz upgrade quando precisar de mais propostas ou funcionalidades avancadas.",
    },
    {
      question: "Como envio a proposta pro cliente?",
      answer: "Apos criar a proposta, voce gera um link exclusivo com um clique. Esse link pode ser enviado por WhatsApp, e-mail ou qualquer outro meio. O cliente visualiza tudo no celular de forma profissional.",
    },
    {
      question: "Funciona no celular?",
      answer: "Sim! O JARDINEI foi desenvolvido pensando em quem trabalha no campo. A interface funciona perfeitamente no celular, permitindo criar e enviar propostas de qualquer lugar.",
    },
    {
      question: "Posso cancelar a qualquer momento?",
      answer: "Sim, voce pode cancelar quando quiser, sem multa ou burocracia. Seu acesso continua ate o fim do periodo ja pago.",
    },
    {
      question: "Tem contrato de fidelidade?",
      answer: "Nao temos contrato de fidelidade. Se escolher o plano anual, voce economiza 20%, mas pode optar pelo mensal se preferir mais flexibilidade.",
    },
    {
      question: "Como funciona a assinatura digital?",
      answer: "O cliente pode aceitar a proposta diretamente pelo celular. Ele confirma o nome, aceita os termos e tudo fica documentado. Voce recebe notificacao quando isso acontece.",
    },
    {
      question: "Posso personalizar as propostas com minha marca?",
      answer: "Sim! Nos planos pagos voce pode adicionar seu logo, escolher cores e personalizar o visual das propostas para transmitir mais profissionalismo.",
    },
    {
      question: "E se eu tiver duvidas ou problemas?",
      answer: "Temos suporte por WhatsApp e e-mail. No plano Pro, voce tem atendimento prioritario. Tambem disponibilizamos tutoriais em video para ajudar voce a usar todas as funcionalidades.",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            FAQ
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Perguntas{" "}
            <span className="text-emerald-600">frequentes</span>
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-white border border-neutral-200/80 rounded-xl px-5 data-[state=open]:shadow-md transition-shadow"
              >
                <AccordionTrigger className="text-left font-medium hover:no-underline py-4 text-sm text-neutral-900">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-neutral-500 pb-4 text-sm">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
});
