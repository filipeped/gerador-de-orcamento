import { X, Check } from "lucide-react";

export function ComparisonSection() {
  return (
    <section className="py-20 md:py-32 bg-muted">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-wider mb-4">
            Antes vs Depois
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6">
            Qual proposta <span className="text-gradient">você fecharia?</span>
          </h2>
        </div>

        {/* Comparison Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          {/* Before - Bad Example */}
          <div className="bg-card rounded-2xl border-2 border-destructive/20 overflow-hidden shadow-lg">
            <div className="bg-destructive/10 px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                <X className="text-destructive" size={20} />
              </div>
              <div>
                <p className="font-semibold text-destructive">Sem VerdePro</p>
                <p className="text-sm text-muted-foreground">Proposta genérica</p>
              </div>
            </div>
            
            {/* WhatsApp Mock */}
            <div className="p-6 bg-[#E5DDD5]">
              <div className="bg-card rounded-lg p-4 shadow-sm max-w-[280px] ml-auto">
                <p className="text-sm mb-2">
                  Oi, segue orçamento do jardim:
                </p>
                <p className="text-sm mb-2">
                  - Plantas: R$ 800<br />
                  - Mão de obra: R$ 1.200<br />
                  - Total: R$ 2.000
                </p>
                <p className="text-sm text-muted-foreground">
                  Me avisa se fechou! 👍
                </p>
                <p className="text-xs text-muted-foreground text-right mt-2">14:32 ✓✓</p>
              </div>
            </div>
            
            {/* Problems List */}
            <div className="p-6 space-y-3">
              <div className="flex items-start gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Sem fotos das plantas</span>
              </div>
              <div className="flex items-start gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Parece amador e desorganizado</span>
              </div>
              <div className="flex items-start gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Cliente não sente confiança</span>
              </div>
              <div className="flex items-start gap-3">
                <X className="text-destructive mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Difícil de comparar preços</span>
              </div>
            </div>
          </div>

          {/* After - Good Example */}
          <div className="bg-card rounded-2xl border-2 border-primary overflow-hidden shadow-lg">
            <div className="bg-verde-50 px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center">
                <Check className="text-primary" size={20} />
              </div>
              <div>
                <p className="font-semibold text-primary">Com VerdePro</p>
                <p className="text-sm text-muted-foreground">Proposta profissional</p>
              </div>
            </div>
            
            {/* VerdePro Proposal Mock */}
            <div className="p-6 bg-verde-50/50">
              <div className="bg-card rounded-xl shadow-md overflow-hidden border border-verde-200">
                {/* Header */}
                <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
                  <span className="font-semibold text-sm">🌿 João Paisagismo</span>
                  <span className="text-xs opacity-80">Proposta #0042</span>
                </div>
                
                {/* Content */}
                <div className="p-4 space-y-3">
                  <p className="text-xs text-muted-foreground">Para: Sr. Carlos Silva</p>
                  
                  {/* Mini Plant Grid */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {["🌳", "🌸", "🌿", "🌺"].map((emoji, i) => (
                      <div key={i} className="aspect-square bg-verde-100 rounded-lg flex items-center justify-center text-lg">
                        {emoji}
                      </div>
                    ))}
                  </div>
                  
                  {/* Total */}
                  <div className="bg-verde-50 rounded-lg p-2 text-center border border-verde-200">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-lg font-bold text-primary">R$ 2.000</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Benefits List */}
            <div className="p-6 space-y-3">
              <div className="flex items-start gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Fotos das plantas selecionadas</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Visual profissional e organizado</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Cliente confia e fecha mais rápido</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="text-primary mt-0.5 flex-shrink-0" size={18} />
                <span className="text-sm text-muted-foreground">Assinatura digital integrada</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
