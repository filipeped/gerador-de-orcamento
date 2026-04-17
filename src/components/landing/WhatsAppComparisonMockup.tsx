import { memo } from "react";
import { Check, X } from "lucide-react";

export const WhatsAppComparisonMockup = memo(function WhatsAppComparisonMockup() {
  return (
    <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-start max-w-4xl mx-auto">
      {/* ANTES - WhatsApp amador */}
      <div className="relative">
        <div className="absolute -top-3 left-4 z-10 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          Antes · Amador
        </div>
        <div className="bg-[#e5ddd5] rounded-2xl overflow-hidden shadow-xl border border-neutral-200">
          {/* WhatsApp header */}
          <div className="bg-[#075e54] text-white px-3 py-2 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-neutral-300 flex items-center justify-center text-neutral-600 text-xs font-bold">
              RS
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Rafaela Cliente</p>
              <p className="text-[10px] text-emerald-100">online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="p-3 space-y-2 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22><rect width=%2260%22 height=%2260%22 fill=%22%23e5ddd5%22/></svg>')] min-h-[320px]">
            {/* Cliente pediu */}
            <div className="flex">
              <div className="bg-white rounded-lg rounded-tl-none px-3 py-2 shadow-sm max-w-[80%]">
                <p className="text-xs text-neutral-800">Oi, quanto fica pra fazer um jardim la em casa?</p>
                <p className="text-[9px] text-neutral-400 text-right mt-1">14:32</p>
              </div>
            </div>

            {/* Jardineiro respondeu amador */}
            <div className="flex justify-end">
              <div className="bg-[#dcf8c6] rounded-lg rounded-tr-none px-3 py-2 shadow-sm max-w-[85%]">
                <p className="text-xs text-neutral-800 whitespace-pre-line leading-relaxed">
                  {`oi, então
da uns 1500 reais tudo
tenho q colocar grama, adubo, umas plantas
pix 300 agora e o resto depois q eu começar
me avisa ai`}
                </p>
                <p className="text-[9px] text-neutral-400 text-right mt-1">14:45 ✓✓</p>
              </div>
            </div>

            {/* Cliente sumiu */}
            <div className="flex">
              <div className="bg-white rounded-lg rounded-tl-none px-3 py-2 shadow-sm max-w-[80%]">
                <p className="text-xs text-neutral-800">ah ta, vou pensar e te falo</p>
                <p className="text-[9px] text-neutral-400 text-right mt-1">15:02</p>
              </div>
            </div>

            {/* Silencio */}
            <div className="flex justify-center mt-6">
              <div className="bg-neutral-900/10 rounded-full px-3 py-1">
                <p className="text-[10px] text-neutral-600 italic">3 dias depois...</p>
              </div>
            </div>

            <div className="flex">
              <div className="bg-white rounded-lg rounded-tl-none px-3 py-2 shadow-sm">
                <p className="text-xs text-neutral-800">👀</p>
                <p className="text-[9px] text-neutral-400 text-right mt-1">leu</p>
              </div>
            </div>
          </div>

          {/* Status bar */}
          <div className="bg-red-50 border-t border-red-200 px-3 py-2 flex items-center justify-center gap-1.5">
            <X size={12} className="text-red-600" strokeWidth={3} />
            <p className="text-[11px] text-red-600 font-semibold">Cliente sumiu · Serviço perdido</p>
          </div>
        </div>
      </div>

      {/* DEPOIS - Jardinei profissional */}
      <div className="relative md:mt-6">
        <div className="absolute -top-3 left-4 z-10 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
          Depois · Profissional
        </div>
        <div className="bg-white rounded-2xl overflow-hidden shadow-xl border-2 border-emerald-500">
          {/* Jardinei header */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.5 12c0 .5-.1 1-.2 1.5l3.3 2.6c.3.2.4.7.2 1l-3.1 5.4c-.2.3-.6.5-1 .3l-3.9-1.6c-.8.6-1.7 1.1-2.6 1.4l-.6 4.1c-.1.4-.4.7-.8.7H8.2c-.4 0-.7-.3-.8-.7L6.8 23c-.9-.3-1.8-.8-2.6-1.4l-3.9 1.6c-.4.2-.8 0-1-.3L-3.8 17.5c-.2-.3-.1-.8.2-1l3.3-2.6c-.1-.5-.2-1-.2-1.5" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold leading-tight">Jardino Jardinagem</p>
              <p className="text-[10px] text-emerald-100">Proposta #0042 · Rafaela Santos</p>
            </div>
            <div className="bg-white/20 rounded-full px-2 py-0.5">
              <p className="text-[9px] font-bold">PRO</p>
            </div>
          </div>

          {/* Proposal preview */}
          <div className="p-4 space-y-3 min-h-[320px]">
            {/* Status */}
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-3 py-1.5 rounded-full border border-emerald-200">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Proposta Ativa
              </span>
            </div>

            {/* Items */}
            <div className="space-y-2">
              {[
                {
                  name: "Implantação de Jardim",
                  price: "R$ 1.800",
                  img: "https://wsrv.nl/?url=https://cdn.guiase.net/wp-content/uploads/sites/1210/2019/02/Turf-Page-Section-shutterstock_585101671-1080x675.jpg&w=64&h=64&fit=cover&output=webp",
                },
                {
                  name: "Grama Esmeralda (50m²)",
                  price: "R$ 750",
                  img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2013/08/Grama-esmeralda-paisagismo.jpg&w=64&h=64&fit=cover&output=webp",
                },
                {
                  name: "Guaimbé Brasileiro (4 un)",
                  price: "R$ 320",
                  img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2011/05/philodendron_bipinnatifidum.jpg&w=64&h=64&fit=cover&output=webp",
                },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between bg-neutral-50 rounded-lg px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.img}
                      alt={item.name}
                      loading="lazy"
                      className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                    />
                    <span className="text-xs font-medium text-neutral-800">{item.name}</span>
                  </div>
                  <span className="text-xs font-bold text-neutral-900">{item.price}</span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-3 flex items-center justify-between text-white">
              <span className="text-xs font-medium opacity-90">Total</span>
              <span className="text-2xl font-bold">R$ 2.870</span>
            </div>

            {/* CTA button */}
            <div className="bg-emerald-500 rounded-xl py-3 flex items-center justify-center gap-2 text-white">
              <Check size={16} strokeWidth={3} />
              <span className="text-sm font-bold">Aprovada em 2h</span>
            </div>
          </div>

          {/* Status bar */}
          <div className="bg-emerald-50 border-t border-emerald-200 px-3 py-2 flex items-center justify-center gap-1.5">
            <Check size={12} className="text-emerald-700" strokeWidth={3} />
            <p className="text-[11px] text-emerald-700 font-semibold">Cliente aprovou · Serviço fechado em 2h</p>
          </div>
        </div>
      </div>
    </div>
  );
});
