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
      question: "Funciona pra paisagismo ou so jardinagem?",
      answer: "Funciona pra qualquer tipo de servico ao ar livre: jardinagem, paisagismo, poda, manutencao de jardim, limpeza de terreno, irrigacao e muito mais. Voce personaliza os servicos e valores do seu jeito.",
    },
    {
      question: "Meu cliente precisa instalar algum app?",
      answer: "Nao! Voce envia um link por WhatsApp e o cliente abre direto no celular. Ele ve a proposta completa e aprova com um clique. Sem app, sem cadastro, sem complicacao.",
    },
    {
      question: "Posso colocar minha marca e meus precos?",
      answer: "Sim. Sua logo, suas cores e seus precos aparecem na proposta. O cliente recebe um documento profissional que parece de uma empresa grande, mesmo que voce trabalhe sozinho.",
    },
    {
      question: "E se eu nao gostar? Tem garantia?",
      answer: "Voce tem 3 dias gratis pra testar tudo sem compromisso. Se assinar e nao gostar, devolvemos 100% do valor em ate 7 dias. Sem perguntas, sem burocracia.",
    },
    {
      question: "Quanto custa?",
      answer: "Plano Mensal R$97/mes ou Anual R$67/mes (cobrado R$804/ano). Na pratica, um unico servico aprovado ja paga o investimento do mes inteiro.",
    },
    {
      question: "Preciso de computador?",
      answer: "Nao. Funciona no celular, tablet ou computador. Crie e envie propostas de qualquer lugar, ate no meio de um servico.",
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
