import { Link } from "react-router-dom";
import { ArrowRight, Check, Leaf } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 pb-16 bg-neutral-50 overflow-hidden">
      {/* Textura: dot grid + radial glow verde sutil */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_40%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.05)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] pointer-events-none" />

      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left">
            {/* Eyebrow (call-out do target) */}
            <div className="inline-flex items-center gap-2 bg-white border border-emerald-200 text-emerald-700 text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full mb-5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Pra donos de paisagismo e floricultura
            </div>

            {/* Headline */}
            <h1 className="text-[2.75rem] sm:text-5xl lg:text-[4.25rem] font-medium tracking-[-0.035em] text-neutral-900 leading-[1.05] mb-6 text-balance">
              Pare de perder 8 de cada 10 orçamentos.{" "}
              <span className="text-emerald-600">Feche o dobro</span> com uma proposta que o cliente não consegue ignorar.
            </h1>

            {/* Subheadline */}
            <p className="text-lg text-neutral-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Em <strong className="text-neutral-900">3 minutos</strong> você manda um link pro WhatsApp do cliente. Ele abre, vê sua marca, as fotos das plantas, o preço justificado — e aprova com 1 toque. <strong className="text-neutral-900">Sem voltar pra pechinchar.</strong>
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link
                to="/checkout?plan=pro"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-0.5"
              >
                Quero Minha Primeira Proposta Hoje
                <ArrowRight size={18} />
              </Link>
              <a
                href="#precos"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-neutral-200 hover:bg-neutral-100 text-neutral-700 font-medium rounded-full transition-colors"
              >
                Ver preços
              </a>
            </div>

            {/* Preço + ROI */}
            <p className="text-sm font-medium text-neutral-600 mt-5">
              R$97/mês · <span className="text-emerald-600">1 serviço a mais por mês já paga 10x</span>
            </p>

            {/* Trust */}
            <p className="text-xs text-neutral-500 mt-2">
              Garantia 7 dias · Devolvemos 100% no Pix · Cancele quando quiser
            </p>

            {/* Social Proof */}
            <div className="mt-8 flex items-center justify-center lg:justify-start gap-6">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  <div className="w-9 h-9 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">R</div>
                  <div className="w-9 h-9 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold">M</div>
                  <div className="w-9 h-9 rounded-full bg-emerald-700 border-2 border-white flex items-center justify-center text-white text-xs font-bold">A</div>
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-neutral-900">500+ empresas</p>
                  <p className="text-xs text-neutral-500">já faturaram <strong className="text-emerald-600">+R$2M</strong> em propostas Jardinei</p>
                </div>
              </div>
            </div>
          </div>

          {/* Visual - iPhone Mockup */}
          <div className="relative animate-float-up scale-[0.85] sm:scale-100 origin-top">
            <div className="relative mx-auto w-[280px] sm:w-[300px] lg:w-[340px]">


              {/* iPhone Frame */}
              <div className="relative">
                {/* Side buttons - Left */}
                <div className="absolute -left-[3px] top-28 w-[3px] h-8 bg-neutral-700 rounded-l-sm" />
                <div className="absolute -left-[3px] top-44 w-[3px] h-12 bg-neutral-700 rounded-l-sm" />
                <div className="absolute -left-[3px] top-60 w-[3px] h-12 bg-neutral-700 rounded-l-sm" />
                {/* Side button - Right */}
                <div className="absolute -right-[3px] top-36 w-[3px] h-16 bg-neutral-700 rounded-r-sm" />

                {/* Phone body */}
                <div className="relative bg-neutral-900 rounded-[3rem] p-[3px] shadow-2xl">
                  {/* Inner frame */}
                  <div className="relative bg-neutral-900 rounded-[2.8rem] p-[10px] overflow-hidden">

                    {/* Screen bezel */}
                    <div className="relative bg-black rounded-[2.2rem] overflow-hidden">
                      {/* Dynamic Island */}
                      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-black w-24 h-7 rounded-full" />

                      {/* Screen */}
                      <div className="relative bg-white rounded-[2.2rem] overflow-hidden">
                        {/* Status Bar */}
                        <div className="relative pt-3 pb-1 px-8 flex items-center justify-between text-[11px] text-neutral-900 font-semibold">
                          <span className="w-12">9:41</span>
                          <div className="flex items-center gap-1.5">
                            {/* Signal bars */}
                            <div className="flex items-end gap-[2px] h-3">
                              <div className="w-[3px] h-[4px] bg-neutral-900 rounded-[1px]" />
                              <div className="w-[3px] h-[6px] bg-neutral-900 rounded-[1px]" />
                              <div className="w-[3px] h-[8px] bg-neutral-900 rounded-[1px]" />
                              <div className="w-[3px] h-[10px] bg-neutral-900 rounded-[1px]" />
                            </div>
                            {/* WiFi */}
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 18c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0-6c3.03 0 5.78 1.23 7.76 3.22l-2.12 2.12C16.2 15.9 14.2 15 12 15s-4.2.9-5.64 2.34l-2.12-2.12C6.22 13.23 8.97 12 12 12zm0-6c4.42 0 8.44 1.79 11.34 4.69l-2.12 2.12C18.78 10.37 15.53 9 12 9s-6.78 1.37-9.22 3.81L.66 10.69C3.56 7.79 7.58 6 12 6z"/>
                            </svg>
                            {/* Battery */}
                            <div className="flex items-center">
                              <div className="w-6 h-[11px] border-[1.5px] border-neutral-900 rounded-[3px] flex items-center p-[2px]">
                                <div className="w-full h-full bg-neutral-900 rounded-[1px]" />
                              </div>
                              <div className="w-[2px] h-[5px] bg-neutral-900 rounded-r-sm ml-[1px]" />
                            </div>
                          </div>
                        </div>

                        {/* Notificação animada */}
                        <div className="absolute top-12 left-2 right-2 z-40 animate-notification">
                          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg border border-neutral-200 p-2.5 flex items-center gap-2">
                            <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Check size={14} className="text-white" strokeWidth={3} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] font-bold text-neutral-900">Cliente aprovou!</p>
                              <p className="text-[9px] text-neutral-500">Rafaela aceitou a proposta</p>
                            </div>
                            <span className="text-[8px] text-neutral-400">agora</span>
                          </div>
                        </div>

                        {/* Screen Content */}
                        <div className="bg-neutral-50">
                          {/* App Header */}
                          <div className="bg-emerald-500 px-3 sm:px-5 py-3 sm:py-4 text-white">
                            <div className="flex items-center gap-3">
                              <img
                                src="https://wsrv.nl/?url=https://www.encontraresende.com.br/wp-content/uploads/2016/10/Logo%20-%20Whatsapp%20e%20facebook-1476053595.png&w=88&h=88&fit=cover&output=webp"
                                alt="Jardino"
                                loading="lazy"
                                className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl object-cover bg-white"
                              />
                              <div>
                                <p className="font-bold text-[12px] sm:text-[14px] tracking-tight">Jardino Jardinagem</p>
                                <p className="text-[10px] sm:text-[11px] text-emerald-100/90 font-medium">Proposta #0042</p>
                              </div>
                            </div>
                          </div>

                          {/* Proposal Content */}
                          <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                            {/* Status Badge */}
                            <div className="flex justify-center -mt-2 sm:-mt-3">
                              <span className="bg-neutral-100 text-neutral-600 text-[9px] sm:text-[10px] font-semibold px-3 py-1 sm:px-4 sm:py-1.5 rounded-full border border-neutral-200 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-emerald-500 rounded-full" />
                                Aguardando aprovacao
                              </span>
                            </div>

                            {/* Client Info */}
                            <div className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-neutral-200">
                              <div className="flex items-center gap-2 sm:gap-3">
                                <img
                                  src="https://wsrv.nl/?url=https://mendespromotora.com.br/img/img-010.jpg&w=80&h=80&fit=cover&output=webp"
                                  alt="Rafaela Santos"
                                  loading="lazy"
                                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-[8px] sm:text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">Cliente</p>
                                  <p className="text-[11px] sm:text-xs font-semibold text-neutral-900 truncate">Rafaela Santos</p>
                                </div>
                                <div className="text-right bg-neutral-50 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-md sm:rounded-lg">
                                  <p className="text-[7px] sm:text-[8px] text-neutral-400 uppercase tracking-wider font-semibold">Validade</p>
                                  <p className="text-[10px] sm:text-xs font-bold text-neutral-900">7 dias</p>
                                </div>
                              </div>
                            </div>

                            {/* Items */}
                            <div className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-neutral-200">
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-[8px] sm:text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">Itens do orcamento</p>
                                <span className="text-[8px] text-neutral-400">5 itens</span>
                              </div>
                              <div className="space-y-1.5 sm:space-y-2">
                                {[
                                  { name: "Implantacao de Jardim", price: "R$ 1.800", img: "https://wsrv.nl/?url=https://cdn.guiase.net/wp-content/uploads/sites/1210/2019/02/Turf-Page-Section-shutterstock_585101671-1080x675.jpg&w=64&h=64&fit=cover&output=webp" },
                                  { name: "Grama Esmeralda (50m)", price: "R$ 750", img: "https://wsrv.nl/?url=https://static.wixstatic.com/media/1f6151_2a339dcfb14e413b983309b935357b8c~mv2.png&w=64&h=64&fit=cover&output=webp" },
                                  { name: "Guaimbe (4 un)", price: "R$ 320", img: "https://wsrv.nl/?url=https://cdn.awsli.com.br/2772/2772039/produto/380902041/philodendron-shangrilla-2-tenj37xp5u.webp&w=64&h=64&fit=cover&output=webp" },
                                ].map((item, i) => (
                                  <div key={i} className="flex items-center gap-2 py-1 border-b border-neutral-100 last:border-0 last:pb-0">
                                    <img src={item.img} alt={item.name} loading="lazy" className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover" />
                                    <span className="flex-1 text-[9px] sm:text-[10px] text-neutral-800 font-medium truncate">{item.name}</span>
                                    <span className="text-[9px] sm:text-[10px] font-bold text-neutral-900">{item.price}</span>
                                  </div>
                                ))}
                              </div>
                              {/* More items indicator */}
                              <div className="mt-2 pt-2 border-t border-neutral-100 text-center">
                                <span className="text-[8px] text-neutral-400">+ 2 itens abaixo</span>
                              </div>
                            </div>

                            {/* Total */}
                            <div className="bg-emerald-50 rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-emerald-200">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] sm:text-xs font-medium text-neutral-600">Total</span>
                                <span className="text-lg sm:text-xl font-bold text-emerald-600">R$ 2.360</span>
                              </div>
                            </div>

                            {/* Accept Button */}
                            <button className="w-full py-2.5 sm:py-3 bg-emerald-500 text-white font-semibold rounded-xl sm:rounded-2xl text-[11px] sm:text-sm">
                              Aceitar Proposta
                            </button>
                          </div>
                        </div>

                        {/* Home Indicator */}
                        <div className="bg-neutral-100 pb-2 pt-1.5 flex justify-center">
                          <div className="w-32 h-[5px] bg-neutral-900 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating notification */}
              <div className="hidden sm:block absolute -top-4 -right-6 lg:-right-12 z-10">
                <div className="bg-white rounded-xl shadow-lg border border-neutral-200 p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <Check size={16} className="text-white" strokeWidth={3} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-900">Cliente visualizou!</p>
                      <p className="text-[10px] text-neutral-400">Agora mesmo</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating catalog badge */}
              <div className="hidden sm:block absolute -bottom-4 -left-6 lg:-left-12 z-10">
                <div className="bg-white rounded-xl shadow-lg border border-neutral-200 p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <Leaf size={16} className="text-white" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-emerald-600">800+</p>
                      <p className="text-[10px] text-neutral-400">Plantas</p>
                    </div>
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
