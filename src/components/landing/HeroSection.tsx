import { Link } from "react-router-dom";
import { ArrowRight, Check, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 md:pt-0 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 right-0 w-96 h-96 bg-verde-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-20 left-0 w-96 h-96 bg-verde-200 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left animate-fade-in">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-verde-100 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              +5.000 profissionais já usam
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6">
              Crie propostas profissionais e{" "}
              <span className="text-gradient">feche mais orçamentos</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
              O app que jardineiros e paisagistas brasileiros usam para impressionar clientes e ganhar mais dinheiro.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
              <Button variant="hero" size="xl" asChild>
                <Link to="/cadastro">
                  Começar Grátis
                  <ArrowRight className="ml-2" size={20} />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="#demo">Ver Demonstração</a>
              </Button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="text-primary" size={16} />
                <span>Grátis para começar</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="text-primary" size={16} />
                <span>Sem cartão de crédito</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="text-primary" size={16} />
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
