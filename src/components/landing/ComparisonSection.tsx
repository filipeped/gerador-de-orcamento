import { X, Check } from "lucide-react";

export function ComparisonSection() {
  return (
    <section className="py-16 md:py-24 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <span className="inline-block text-primary font-semibold text-xs sm:text-sm uppercase tracking-wider mb-3 md:mb-4">
            Antes vs Depois
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-4 md:mb-6 leading-tight">
            Qual proposta <span className="text-gradient">você fecharia?</span>
          </h2>
        </div>

        {/* Comparison Cards */}
        <div className="grid md:grid-cols-2 gap-4 md:gap-6 lg:gap-8 max-w-5xl mx-auto">
          {/* Before - Bad Example */}
          <div className="bg-card rounded-2xl border-2 border-destructive/20 overflow-hidden shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-destructive/10 px-4 md:px-6 py-3 md:py-4 flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
                <X className="text-destructive" size={18} />
              </div>
              <div>
                <p className="font-semibold text-destructive text-sm md:text-base">Sem JARDINEI</p>
                <p className="text-xs md:text-sm text-muted-foreground">Proposta genérica</p>
              </div>
            </div>
            
            {/* WhatsApp Mock */}
            <div className="p-4 md:p-6 bg-[#E5DDD5]">
              <div className="bg-card rounded-lg p-3 md:p-4 shadow-sm max-w-[260px] md:max-w-[280px] ml-auto">
                <p className="text-xs md:text-sm mb-2">
                  Oi, segue orçamento do jardim:
                </p>
                <p className="text-xs md:text-sm mb-2">
                  - Plantas: R$ 800<br />
                  - Mão de obra: R$ 1.200<br />
                  - Total: R$ 2.000
                </p>
                <p className="text-xs md:text-sm text-muted-foreground">
                  Me avisa se fechou! 👍
                </p>
                <p className="text-xs text-muted-foreground text-right mt-2">14:32 ✓✓</p>
              </div>
            </div>

            {/* Problems List */}
            <div className="p-4 md:p-6 space-y-2 md:space-y-3">
              <div className="flex items-start gap-2 md:gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Sem fotos das plantas</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Parece amador</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Cliente não confia</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Difícil comparar</span>
              </div>
            </div>
          </div>

          {/* After - Good Example */}
          <div className="bg-card rounded-2xl border-2 border-primary overflow-hidden shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-verde-50 px-4 md:px-6 py-3 md:py-4 flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-verde-100 flex items-center justify-center flex-shrink-0">
                <Check className="text-primary" size={18} />
              </div>
              <div>
                <p className="font-semibold text-primary text-sm md:text-base">Com JARDINEI</p>
                <p className="text-xs md:text-sm text-muted-foreground">Proposta profissional</p>
              </div>
            </div>

            {/* JARDINEI Proposal Mock */}
            <div className="p-4 md:p-6 bg-verde-50/50">
              <div className="bg-card rounded-xl shadow-md overflow-hidden border border-verde-200">
                {/* Header */}
                <div className="bg-primary text-primary-foreground px-3 md:px-4 py-2 md:py-3 flex items-center justify-between">
                  <span className="font-semibold text-xs md:text-sm">🌿 João Paisagismo</span>
                  <span className="text-xs opacity-80">Proposta #0042</span>
                </div>

                {/* Content */}
                <div className="p-3 md:p-4 space-y-2 md:space-y-3">
                  <p className="text-xs text-muted-foreground">Para: Sr. Carlos Silva</p>

                  {/* Mini Plant Grid */}
                  <div className="grid grid-cols-4 gap-1 md:gap-1.5">
                    {["🌳", "🌸", "🌿", "🌺"].map((emoji, i) => (
                      <div key={i} className="aspect-square bg-verde-100 rounded-lg flex items-center justify-center text-base md:text-lg">
                        {emoji}
                      </div>
                    ))}
                  </div>

                  {/* Total */}
                  <div className="bg-verde-50 rounded-lg p-2 text-center border border-verde-200">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-base md:text-lg font-bold text-primary">R$ 2.000</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefits List */}
            <div className="p-4 md:p-6 space-y-2 md:space-y-3">
              <div className="flex items-start gap-2 md:gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Fotos das plantas</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Visual profissional</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Fecha mais rápido</span>
              </div>
              <div className="flex items-start gap-2 md:gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-xs md:text-sm text-muted-foreground">Assinatura digital</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
