import { memo } from "react";
import { X, Check, Image, FileText, PenLine, Bell, Leaf } from "lucide-react";

export const ComparisonSection = memo(function ComparisonSection() {
  return (
    <section className="py-20 md:py-28 bg-neutral-50 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider mb-3">
            Antes vs Depois
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-900 mb-4">
            Qual proposta <span className="text-emerald-600">voce fecharia?</span>
          </h2>
          <p className="text-neutral-500">
            Veja a diferenca entre enviar um orcamento generico e uma proposta profissional
          </p>
        </div>

        {/* Comparison Cards */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-10 max-w-5xl mx-auto items-start px-1">

          {/* Before - Generic WhatsApp */}
          <div className="relative mt-4">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-red-500 text-white text-xs font-medium px-3 py-1.5 rounded-full">
                Orcamento Generico
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-lg overflow-hidden pt-6">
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
                    <p className="text-sm text-gray-800 mt-2">Segue orcamento:</p>
                    <div className="text-sm text-gray-800 mt-1 font-mono text-xs bg-gray-50 p-2 rounded">
                      Plantas: R$ 800<br />
                      Mao de obra: R$ 1.200<br />
                      Terra/Adubo: R$ 450<br />
                      <strong>Total: R$ 2.450</strong>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Me avisa se fechou!</p>
                    <p className="text-[10px] text-gray-400 text-right mt-1">14:32</p>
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
                    "Baixa conversao",
                  ].map((text, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center">
                        <X className="text-red-500" size={10} />
                      </div>
                      <span className="text-xs text-neutral-600">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* After - JARDINEI Proposal */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1">
                <Leaf size={12} />
                Proposta JARDINEI
              </span>
            </div>

            <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-lg overflow-hidden pt-6">
              {/* Browser-like header */}
              <div className="px-4 pb-4">
                <div className="bg-neutral-100 rounded-t-xl p-2 flex items-center gap-2 border-b border-neutral-200">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 bg-white rounded px-3 py-1 text-[10px] text-neutral-400 truncate">
                    app.jardinei.com/proposta/0042
                  </div>
                </div>

                {/* App Content */}
                <div className="bg-white border-x border-b border-neutral-200 rounded-b-xl">
                  {/* Header */}
                  <div className="p-4 border-b border-neutral-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                          <Leaf className="text-white" size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-900 text-sm">Verde & Vida</p>
                          <p className="text-[11px] text-neutral-500">Proposta #0042</p>
                        </div>
                      </div>
                      <span className="bg-amber-100 text-amber-700 text-[10px] font-medium px-2 py-1 rounded">
                        Aguardando
                      </span>
                    </div>
                  </div>

                  {/* Client Info */}
                  <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-100">
                    <p className="text-[10px] text-neutral-400 uppercase tracking-wide">Cliente</p>
                    <p className="text-sm font-medium text-neutral-900">Carlos Silva</p>
                  </div>

                  {/* Items Table */}
                  <div className="p-4">
                    <p className="text-[10px] text-neutral-400 uppercase tracking-wide mb-2">Itens</p>
                    <div className="space-y-2">
                      {[
                        { name: "Palmeira Imperial", qty: "2 un", price: "R$ 400" },
                        { name: "Orquidea Phalaenopsis", qty: "4 un", price: "R$ 200" },
                        { name: "Mao de obra", qty: "1 dia", price: "R$ 1.200" },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-1.5 border-b border-neutral-100 last:border-0">
                          <span className="text-xs text-neutral-700">{item.name}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] text-neutral-400">{item.qty}</span>
                            <span className="text-xs font-medium text-neutral-900 w-16 text-right">{item.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="mx-4 mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-neutral-600">Total</span>
                      <span className="text-lg font-semibold text-emerald-600">R$ 2.450</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="px-4 pb-4">
                    <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-full text-sm font-medium transition-colors">
                      Aceitar Proposta
                    </button>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-emerald-50 border-t border-emerald-100 p-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Image, text: "Fotos das plantas" },
                    { icon: FileText, text: "Itens detalhados" },
                    { icon: PenLine, text: "Assinatura digital" },
                    { icon: Bell, text: "Notificacoes" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
                        <Check className="text-emerald-600" size={10} />
                      </div>
                      <span className="text-xs text-neutral-600">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-16 text-center">
          <p className="text-neutral-500 text-sm mb-4">Profissionais que usam JARDINEI relatam:</p>
          <div className="flex flex-wrap justify-center gap-10">
            {[
              { value: "+40%", label: "Taxa de conversao" },
              { value: "3x", label: "Mais respostas" },
              { value: "-50%", label: "Tempo criando propostas" },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-semibold text-emerald-600">{stat.value}</p>
                <p className="text-xs text-neutral-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
