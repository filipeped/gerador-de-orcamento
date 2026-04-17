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
      question: "Não manjo muito de computador. Vou conseguir usar?",
      answer: "Se você usa WhatsApp, você usa o Jardinei. É só escolher as plantas do catálogo, colocar o valor e apertar enviar. Criamos pensando em quem detesta tecnologia. E se travar em algo, tem suporte no WhatsApp respondendo em minutos.",
    },
    {
      question: "Meus clientes são simples. Eles precisam disso mesmo?",
      answer: "É ao contrário. Cliente simples desconfia MAIS de quem manda orçamento bagunçado no WhatsApp. Proposta com sua marca, foto da planta e total no fim — ele entende, confia e aprova. Já teve cliente fechando R$800 em vaso de planta só porque a proposta parecia coisa séria.",
    },
    {
      question: "Funciona pra paisagismo e floricultura?",
      answer: "Funciona pra qualquer serviço ao ar livre: paisagismo, floricultura, manutenção de jardim, poda, implantação, limpeza de terreno, irrigação. Você personaliza serviços e valores do seu jeito.",
    },
    {
      question: "Meu cliente precisa instalar algum app?",
      answer: "Não. Você envia um link por WhatsApp e o cliente abre direto no celular. Ele vê a proposta completa e aprova com um clique. Sem app, sem cadastro, sem complicação.",
    },
    {
      question: "Posso colocar minha marca e meus preços?",
      answer: "Sim. Sua logo, suas cores e seus preços aparecem na proposta. O cliente recebe um documento profissional que parece de uma empresa grande, mesmo que você trabalhe sozinho.",
    },
    {
      question: "E se eu não gostar? Tem garantia?",
      answer: "Você tem 7 dias de garantia incondicional. Se assinar e não gostar, devolvemos 100% do valor no Pix. Sem perguntas, sem burocracia, sem ligação chata.",
    },
    {
      question: "Preciso de computador?",
      answer: "Não. Funciona no celular, tablet ou computador. Crie e envie propostas de qualquer lugar, até no meio de um serviço.",
    },
  ];

  return (
    <section id="duvidas" className="py-12 md:py-16 bg-white">
      <div className="container mx-auto px-5 sm:px-6">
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
                className="bg-white border border-neutral-200 rounded-2xl px-5 data-[state=open]:bg-emerald-50/40 data-[state=open]:border-emerald-200 data-[state=open]:shadow-sm transition-all"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-5 text-sm md:text-base text-neutral-900 data-[state=open]:text-emerald-700">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-neutral-700 pb-5 text-sm md:text-base leading-relaxed">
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
