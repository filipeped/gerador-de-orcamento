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
      answer: "Nao! Voce tem 3 dias com tudo liberado. Depois, faca upgrade para continuar criando propostas.",
    },
    {
      question: "Vale a pena pra quem ta comecando?",
      answer: "Com certeza! Na verdade, e quando mais faz diferenca. Cliente ainda nao te conhece, entao a primeira impressao conta muito. Uma proposta bonita passa mais confianca que textao no WhatsApp.",
    },
    {
      question: "Como envio a proposta pro cliente?",
      answer: "Voce gera um link e manda por WhatsApp. O cliente abre no celular sem instalar nada.",
    },
    {
      question: "Funciona no celular?",
      answer: "Sim! Criado pra quem trabalha no campo. Crie e envie propostas de qualquer lugar.",
    },
    {
      question: "Posso cancelar quando quiser?",
      answer: "Sim, sem multa. Seu acesso continua ate o fim do periodo pago.",
    },
    {
      question: "Como funciona a aprovacao digital?",
      answer: "O cliente aceita pelo celular com um clique. Voce recebe notificacao na hora.",
    },
  ];

  return (
    <section id="duvidas" className="py-12 md:py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
            Duvidas <span className="text-emerald-600">frequentes</span>
          </h2>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-2xl mx-auto">
          <Accordion type="single" collapsible className="space-y-2">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 data-[state=open]:bg-white data-[state=open]:shadow-sm transition-all"
              >
                <AccordionTrigger className="text-left font-medium hover:no-underline py-4 text-sm text-neutral-900">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-neutral-600 pb-4 text-sm">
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
