import { Link } from "react-router-dom";
import { ArrowRight, Play, Check, Leaf } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 pb-16 bg-neutral-50">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 -right-32 w-[300px] sm:w-[400px] md:w-[600px] h-[300px] sm:h-[400px] md:h-[600px] bg-emerald-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -left-32 w-[200px] sm:w-[300px] md:w-[400px] h-[200px] sm:h-[300px] md:h-[400px] bg-blue-100/20 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left order-2 lg:order-1">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white border border-neutral-200/80 px-4 py-2 rounded-full text-sm mb-8 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-neutral-600">+5.000 jardineiros ja usam</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-neutral-900 leading-[1.1] mb-6">
              Chega de perder orcamento por mandar preco{" "}
              <span className="text-emerald-600">pelo WhatsApp</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg text-neutral-500 mb-8 max-w-xl mx-auto lg:mx-0">
              Crie propostas profissionais com fotos de plantas em menos de 5 minutos.
              Envie pelo WhatsApp e saiba quando o cliente abriu.
            </p>

            {/* Benefits list */}
            <ul className="flex flex-col gap-3 mb-8 max-w-md mx-auto lg:mx-0">
              {[
                "Catalogo com 500+ plantas brasileiras com fotos",
                "Notificacao quando o cliente visualizar",
                "Cliente aceita com assinatura digital"
              ].map((benefit, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-neutral-600">
                  <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                    <Check size={12} className="text-emerald-600" />
                  </div>
                  {benefit}
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                to="/cadastro"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-full transition-colors shadow-lg shadow-emerald-500/20"
              >
                Criar Conta Gratis
                <ArrowRight size={18} />
              </Link>
              <a
                href="#funcionalidades"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-neutral-200 hover:bg-neutral-100 text-neutral-700 font-medium rounded-full transition-colors"
              >
                <Play size={16} />
                Ver como funciona
              </a>
            </div>

            {/* Trust */}
            <p className="text-xs text-neutral-400 mt-6">
              Gratis para sempre no plano basico • Sem cartao de credito •{" "}
              <Link to="/exemplo" className="text-emerald-600 hover:underline">
                Ver exemplo de proposta
              </Link>
            </p>
          </div>

          {/* Visual */}
          <div className="relative order-1 lg:order-2">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              {/* Main card */}
              <div className="relative bg-white rounded-2xl shadow-2xl shadow-neutral-200/50 border border-neutral-200/80 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <Leaf size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Proposta de Servico</p>
                      <p className="text-xs text-emerald-100">Silva Jardins & Paisagismo</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-4">
                  {/* Client */}
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                    <div>
                      <p className="text-xs text-neutral-400">Cliente</p>
                      <p className="font-medium text-neutral-900">Carlos Mendes</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-400">Validade</p>
                      <p className="font-medium text-sm text-neutral-900">7 dias</p>
                    </div>
                  </div>

                  {/* Services */}
                  <div>
                    <p className="text-xs text-neutral-400 mb-3">Servicos</p>
                    <div className="space-y-2.5">
                      {[
                        { name: "Implantacao de Jardim", price: "R$ 1.800" },
                        { name: "6x Ixora Vermelha", price: "R$ 240" },
                        { name: "4x Palmeira Areca", price: "R$ 320" },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-neutral-600">{item.name}</span>
                          <span className="font-medium text-neutral-900">{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
                    <span className="font-medium text-neutral-700">Total</span>
                    <span className="text-xl font-semibold text-emerald-600">R$ 2.360</span>
                  </div>

                  {/* Accept button */}
                  <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-full transition-colors">
                    Aceitar Proposta
                  </button>
                </div>
              </div>

              {/* Floating notification */}
              <div className="hidden sm:block absolute -top-3 -right-3 bg-white rounded-xl shadow-lg border border-neutral-200/80 p-3 animate-bounce">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center">
                    <Check size={14} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-900">Cliente visualizou!</p>
                    <p className="text-[10px] text-neutral-400">Agora ha pouco</p>
                  </div>
                </div>
              </div>

              {/* Floating stats */}
              <div className="hidden sm:block absolute -bottom-3 -left-3 bg-white rounded-xl shadow-lg border border-neutral-200/80 p-3">
                <div className="text-center">
                  <p className="text-2xl font-semibold text-emerald-600">67%</p>
                  <p className="text-[10px] text-neutral-400">Taxa de fechamento</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
