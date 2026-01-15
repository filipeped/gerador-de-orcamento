import { X, Check, Image, FileText, PenLine, Bell, Leaf } from "lucide-react";

export function ComparisonSection() {
  return (
    <section className="py-16 md:py-24 lg:py-32 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Antes vs Depois
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Qual proposta <span className="text-gradient">você fecharia?</span>
          </h2>
          <p className="text-muted-foreground text-sm md:text-base">
            Veja a diferença entre enviar um orçamento genérico e uma proposta profissional
          </p>
        </div>

        {/* Comparison Cards */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 lg:gap-10 max-w-5xl mx-auto items-start">

          {/* Before - Generic WhatsApp */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-destructive/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                Orçamento Genérico
              </span>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden pt-6">
              {/* Phone Mockup */}
              <div className="px-4 pb-4">
                <div className="bg-[#075E54] rounded-t-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold text-gray-600">
                    CS
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">Carlos Silva</p>
                    <p className="text-green-200 text-xs">online</p>
                  </div>
                </div>

                {/* WhatsApp Chat */}
                <div className="bg-[#ECE5DD] p-3 rounded-b-xl">
                  <div className="bg-white rounded-lg p-3 shadow-sm max-w-[90%] ml-auto">
                    <p className="text-sm text-gray-800">Oi Carlos, tudo bem?</p>
                    <p className="text-sm text-gray-800 mt-2">Segue orçamento:</p>
                    <div className="text-sm text-gray-800 mt-1 font-mono text-xs bg-gray-50 p-2 rounded">
                      Plantas: R$ 800<br />
                      Mão de obra: R$ 1.200<br />
                      Terra/Adubo: R$ 450<br />
                      <strong>Total: R$ 2.450</strong>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Me avisa se fechou!</p>
                    <p className="text-[10px] text-gray-400 text-right mt-1">14:32 ✓✓</p>
                  </div>
                </div>
              </div>

              {/* Problems */}
              <div className="bg-red-50 border-t border-red-100 p-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Sem fotos",
                    "Sem detalhes",
                    "Sem garantia",
                    "Baixa conversão",
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <X className="text-red-500 flex-shrink-0" size={14} />
                      <span className="text-xs text-gray-600">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* After - JARDINEI Proposal */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                <Leaf size={12} />
                Proposta JARDINEI
              </span>
            </div>

            <div className="bg-white rounded-2xl border-2 border-primary/20 shadow-xl overflow-hidden pt-6 ring-4 ring-primary/5">
              {/* Browser-like header */}
              <div className="px-4 pb-4">
                <div className="bg-gray-100 rounded-t-xl p-2 flex items-center gap-2 border-b border-gray-200">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 bg-white rounded px-3 py-1 text-[10px] text-gray-400 truncate">
                    app.jardinei.com/proposta/0042
                  </div>
                </div>

                {/* App Content */}
                <div className="bg-white border-x border-b border-gray-200 rounded-b-xl">
                  {/* Header */}
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-verde-600 flex items-center justify-center">
                          <Leaf className="text-white" size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Verde & Vida</p>
                          <p className="text-[11px] text-gray-500">Proposta #0042</p>
                        </div>
                      </div>
                      <span className="bg-amber-100 text-amber-700 text-[10px] font-medium px-2 py-1 rounded">
                        Aguardando
                      </span>
                    </div>
                  </div>

                  {/* Client Info */}
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide">Cliente</p>
                    <p className="text-sm font-medium text-gray-900">Carlos Silva</p>
                  </div>

                  {/* Items Table */}
                  <div className="p-4">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-2">Itens</p>
                    <div className="space-y-2">
                      {[
                        { name: "Palmeira Imperial", qty: "2 un", price: "R$ 400" },
                        { name: "Orquídea Phalaenopsis", qty: "4 un", price: "R$ 200" },
                        { name: "Mão de obra", qty: "1 dia", price: "R$ 1.200" },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
                          <span className="text-xs text-gray-700">{item.name}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] text-gray-400">{item.qty}</span>
                            <span className="text-xs font-medium text-gray-900 w-16 text-right">{item.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="mx-4 mb-4 p-3 bg-gradient-to-r from-verde-50 to-verde-100 rounded-lg border border-verde-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Total</span>
                      <span className="text-lg font-bold text-primary">R$ 2.450</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="px-4 pb-4">
                    <button className="w-full bg-primary hover:bg-primary/90 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors">
                      Aceitar Proposta
                    </button>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-verde-50 border-t border-verde-100 p-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Image, text: "Fotos das plantas" },
                    { icon: FileText, text: "Itens detalhados" },
                    { icon: PenLine, text: "Assinatura digital" },
                    { icon: Bell, text: "Notificações" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check className="text-primary flex-shrink-0" size={14} />
                      <span className="text-xs text-gray-600">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-8 sm:mt-12 md:mt-16 text-center">
          <p className="text-muted-foreground text-xs sm:text-sm mb-3 sm:mb-4">Profissionais que usam JARDINEI relatam:</p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-10">
            <div>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold text-primary">+40%</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Taxa de conversão</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold text-primary">3x</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Mais respostas</p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl md:text-3xl font-bold text-primary">-50%</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Tempo criando propostas</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
