import { X, Check, MessageCircle, FileText, Camera, TrendingUp, Shield, Clock } from "lucide-react";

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
        <div className="grid md:grid-cols-2 gap-6 lg:gap-10 max-w-6xl mx-auto">

          {/* Before - Generic WhatsApp */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-destructive/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                Orçamento Genérico
              </span>
            </div>

            <div className="bg-card rounded-3xl border border-border shadow-xl overflow-hidden pt-6">
              {/* Phone Mockup */}
              <div className="px-4 pb-4">
                <div className="bg-[#075E54] rounded-t-2xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold text-gray-600">
                    CS
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">Carlos Silva</p>
                    <p className="text-green-200 text-xs">online</p>
                  </div>
                </div>

                {/* WhatsApp Chat */}
                <div className="bg-[#E4DDD6] p-3 min-h-[200px] rounded-b-2xl" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4ccc4' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}>
                  {/* Message bubble */}
                  <div className="bg-white rounded-lg p-3 shadow-sm max-w-[85%] ml-auto mb-2">
                    <p className="text-sm text-gray-800 leading-relaxed">
                      Oi Carlos, tudo bem?
                    </p>
                    <p className="text-sm text-gray-800 leading-relaxed mt-2">
                      Segue orçamento do jardim:
                    </p>
                    <p className="text-sm text-gray-800 leading-relaxed mt-1 font-mono">
                      • Plantas: R$ 800<br />
                      • Mão de obra: R$ 1.200<br />
                      • Terra/Adubo: R$ 450<br />
                      <span className="font-semibold">Total: R$ 2.450</span>
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      Me avisa se fechou! 👍
                    </p>
                    <p className="text-[10px] text-gray-400 text-right mt-1">14:32 ✓✓</p>
                  </div>
                </div>
              </div>

              {/* Problems */}
              <div className="bg-destructive/5 border-t border-destructive/10 p-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Camera, text: "Sem fotos" },
                    { icon: FileText, text: "Sem detalhes" },
                    { icon: Shield, text: "Sem garantia" },
                    { icon: TrendingUp, text: "Baixa conversão" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center">
                        <X className="text-destructive" size={12} />
                      </div>
                      <span className="text-xs text-muted-foreground">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* After - JARDINEI Proposal */}
          <div className="relative">
            <div className="absolute -top-3 left-4 z-10">
              <span className="bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                Proposta JARDINEI
              </span>
            </div>

            <div className="bg-card rounded-3xl border-2 border-primary/30 shadow-xl overflow-hidden pt-6 ring-4 ring-primary/10">
              {/* App Mockup */}
              <div className="px-4 pb-4">
                <div className="bg-gradient-to-r from-primary to-verde-600 rounded-t-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <span className="text-white text-sm">🌿</span>
                      </div>
                      <div>
                        <p className="text-white text-sm font-semibold">Verde & Vida</p>
                        <p className="text-verde-200 text-[10px]">Paisagismo Profissional</p>
                      </div>
                    </div>
                    <span className="bg-white/20 text-white text-[10px] px-2 py-1 rounded-full">
                      #0042
                    </span>
                  </div>
                  <p className="text-verde-100 text-xs">Proposta para Carlos Silva</p>
                </div>

                {/* Proposal Content */}
                <div className="bg-background rounded-b-2xl border border-t-0 border-border p-4 space-y-3">
                  {/* Items Preview */}
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-2">Itens inclusos</p>
                    <div className="flex gap-2">
                      {["Palmeira Imperial", "Orquídea", "Samambaia", "+3"].map((item, i) => (
                        <div key={i} className={`flex-1 aspect-square rounded-xl flex items-center justify-center text-xs font-medium ${i === 3 ? "bg-verde-100 text-primary" : "bg-gradient-to-br from-verde-50 to-verde-100 text-verde-700"}`}>
                          {i < 3 ? (
                            <div className="text-center">
                              <span className="text-lg block mb-0.5">{["🌴", "🌸", "🌿"][i]}</span>
                              <span className="text-[8px] leading-tight">{item.split(" ")[0]}</span>
                            </div>
                          ) : item}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price */}
                  <div className="bg-gradient-to-r from-verde-50 to-verde-100/50 rounded-xl p-3 border border-verde-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Investimento total</p>
                        <p className="text-xl font-bold text-primary">R$ 2.450</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-muted-foreground">Válido até</p>
                        <p className="text-xs font-medium text-foreground">20/01/2025</p>
                      </div>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button className="w-full bg-gradient-to-r from-primary to-verde-600 text-white py-2.5 rounded-xl text-sm font-semibold shadow-md">
                    ✓ Aceitar Proposta
                  </button>
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-verde-50/50 border-t border-verde-100 p-5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: Camera, text: "Fotos das plantas" },
                    { icon: FileText, text: "Detalhamento" },
                    { icon: Shield, text: "Assinatura digital" },
                    { icon: Clock, text: "Notificação em tempo real" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="text-primary" size={12} />
                      </div>
                      <span className="text-xs text-muted-foreground">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-12 md:mt-16 text-center">
          <p className="text-muted-foreground text-sm mb-4">Profissionais que usam JARDINEI relatam:</p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            <div>
              <p className="text-2xl md:text-3xl font-bold text-primary">+40%</p>
              <p className="text-xs text-muted-foreground">Taxa de conversão</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-primary">3x</p>
              <p className="text-xs text-muted-foreground">Mais respostas</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-bold text-primary">-50%</p>
              <p className="text-xs text-muted-foreground">Tempo criando propostas</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
