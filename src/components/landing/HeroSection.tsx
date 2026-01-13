import { Link } from "react-router-dom";
import { ArrowRight, Check, Smartphone, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[100svh] flex items-center pt-20 md:pt-24 pb-12 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 right-0 w-72 md:w-96 h-72 md:h-96 bg-verde-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-20 left-0 w-72 md:w-96 h-72 md:h-96 bg-verde-200 rounded-full blur-3xl opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-verde-50 rounded-full blur-3xl opacity-20" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left order-2 lg:order-1">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-verde-100/80 backdrop-blur-sm text-primary px-4 py-2 rounded-full text-sm font-medium mb-6 border border-verde-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              +5.000 profissionais já usam
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-[1.1] mb-6">
              Crie propostas profissionais e{" "}
              <span className="text-gradient">feche mais orçamentos</span>
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              O app que jardineiros e paisagistas brasileiros usam para impressionar clientes e ganhar mais dinheiro.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start mb-8">
              <Button variant="hero" size="xl" className="w-full sm:w-auto text-base" asChild>
                <Link to="/cadastro">
                  Começar Grátis
                  <ArrowRight className="ml-2" size={20} />
                </Link>
              </Button>
              <Button variant="outline" size="xl" className="w-full sm:w-auto text-base gap-2" asChild>
                <a href="#funcionalidades">
                  <Play size={18} className="text-primary" />
                  Ver como funciona
                </a>
              </Button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 sm:gap-6 justify-center lg:justify-start text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-verde-100 flex items-center justify-center">
                  <Check className="text-primary" size={12} />
                </div>
                <span>Grátis para começar</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-verde-100 flex items-center justify-center">
                  <Check className="text-primary" size={12} />
                </div>
                <span>Sem cartão de crédito</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-verde-100 flex items-center justify-center">
                  <Check className="text-primary" size={12} />
                </div>
                <span>Cancele quando quiser</span>
              </div>
            </div>
          </div>

          {/* Hero Image - Phone Mockup */}
          <div className="relative flex justify-center lg:justify-end animate-float">
            <div className="relative">
              {/* Phone Frame */}
              <div className="relative bg-foreground rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-background rounded-[2.5rem] overflow-hidden w-[280px] md:w-[320px]">
                  {/* Status Bar */}
                  <div className="bg-muted px-6 py-3 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">9:41</span>
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 bg-muted-foreground/50 rounded-sm" />
                    </div>
                  </div>
                  
                  {/* App Content Preview */}
                  <div className="p-4 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Proposta #0042</p>
                        <p className="font-semibold text-sm">Sr. Carlos Silva</p>
                      </div>
                      <span className="bg-verde-100 text-primary text-xs px-2 py-1 rounded-full">Aprovada</span>
                    </div>
                    
                    {/* Plants Grid */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Plantas selecionadas</p>
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className="aspect-square bg-verde-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">🌿</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Total */}
                    <div className="bg-verde-50 rounded-xl p-3 border border-verde-200">
                      <p className="text-xs text-muted-foreground">Investimento Total</p>
                      <p className="text-2xl font-bold text-primary">R$ 2.450</p>
                    </div>
                    
                    {/* CTA Button */}
                    <div className="bg-primary text-primary-foreground text-center py-3 rounded-xl font-semibold text-sm">
                      ✅ Aceitar Proposta
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 bg-card rounded-xl shadow-lg p-3 animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-verde-100 rounded-full flex items-center justify-center">
                    <Check className="text-primary" size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-medium">Cliente visualizou!</p>
                    <p className="text-xs text-muted-foreground">Agora mesmo</p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 bg-card rounded-xl shadow-lg p-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="text-primary" size={20} />
                  <div>
                    <p className="text-xs font-medium">Envie por WhatsApp</p>
                    <p className="text-xs text-muted-foreground">Em 1 clique</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
