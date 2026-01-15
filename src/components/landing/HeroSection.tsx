import { Link } from "react-router-dom";
import { ArrowRight, Play, Check, Leaf, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 pb-12 md:pt-24 md:pb-16 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-verde-50 via-background to-verde-100/50" />
        <div className="absolute top-20 right-0 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[600px] lg:h-[600px] bg-verde-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] lg:w-[400px] lg:h-[400px] bg-verde-300/20 rounded-full blur-3xl" />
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
              +5.000 jardineiros já usam • 127 se cadastraram esta semana
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-[1.1] mb-6">
              Chega de perder orçamento por mandar preço
              <span className="text-gradient"> pelo WhatsApp</span>
            </h1>

            {/* Subheadline */}
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 max-w-xl mx-auto lg:mx-0">
              Crie propostas profissionais com fotos de plantas em <strong>menos de 5 minutos</strong>.
              Envie pelo WhatsApp e saiba quando o cliente abriu.
            </p>

            {/* Benefits list */}
            <ul className="flex flex-col gap-2 mb-8 max-w-md mx-auto lg:mx-0">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check size={16} className="text-primary flex-shrink-0" />
                Catálogo com 500+ plantas brasileiras com fotos profissionais
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check size={16} className="text-primary flex-shrink-0" />
                Notificação quando o cliente visualizar sua proposta
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check size={16} className="text-primary flex-shrink-0" />
                Cliente aceita com assinatura digital pelo celular
              </li>
            </ul>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button variant="hero" size="xl" className="shadow-lg" asChild>
                <Link to="/cadastro">
                  Criar Conta Grátis
                  <ArrowRight className="ml-2" size={20} />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="#funcionalidades">
                  <Play className="mr-2" size={18} />
                  Ver como funciona
                </a>
              </Button>
            </div>

            {/* Trust */}
            <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center lg:justify-start gap-2">
              <Sparkles size={14} className="text-accent" />
              Grátis para sempre no plano básico • Sem cartão de crédito
            </p>
          </div>

          {/* Visual */}
          <div className="relative order-1 lg:order-2">
            {/* Main Card - Proposal Preview */}
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Glow effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-verde-200/50 to-verde-300/50 rounded-3xl blur-2xl opacity-60" />

              {/* Main card */}
              <div className="relative bg-card rounded-2xl shadow-2xl border border-border overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-secondary p-4 text-primary-foreground">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <Leaf size={20} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Proposta de Serviço</p>
                      <p className="text-xs text-verde-100">Silva Jardins & Paisagismo</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4">
                  {/* Client */}
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Cliente</p>
                      <p className="font-medium">Carlos Mendes</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Validade</p>
                      <p className="font-medium text-sm">7 dias</p>
                    </div>
                  </div>

                  {/* Services */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Serviços</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Implantação de Jardim</span>
                        <span className="font-medium">R$ 1.800</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>6x Ixora Vermelha</span>
                        <span className="font-medium">R$ 240</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>4x Palmeira Areca</span>
                        <span className="font-medium">R$ 320</span>
                      </div>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <span className="font-semibold">Total</span>
                    <span className="text-xl font-bold text-primary">R$ 2.360</span>
                  </div>

                  {/* Accept button */}
                  <Button variant="hero" className="w-full">
                    Aceitar Proposta
                  </Button>
                </div>
              </div>

              {/* Floating notification */}
              <div className="hidden sm:block absolute -top-2 -right-2 md:-top-4 md:-right-4 bg-card rounded-xl shadow-lg border border-border p-2 md:p-3 animate-bounce">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-verde-100 rounded-full flex items-center justify-center">
                    <Check size={14} className="text-primary md:hidden" />
                    <Check size={16} className="text-primary hidden md:block" />
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs font-medium">Cliente visualizou!</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground">Agora há pouco</p>
                  </div>
                </div>
              </div>

              {/* Floating stats */}
              <div className="hidden sm:block absolute -bottom-2 -left-2 md:-bottom-4 md:-left-4 bg-card rounded-xl shadow-lg border border-border p-2 md:p-3">
                <div className="text-center">
                  <p className="text-xl md:text-2xl font-bold text-primary">67%</p>
                  <p className="text-[10px] md:text-xs text-muted-foreground">Taxa de fechamento</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
