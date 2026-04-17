import { memo } from "react";
import { Plus, Search, Lock } from "lucide-react";

export const CreateProposalMockup = memo(function CreateProposalMockup() {
  // Imagens reais do banco de dados Supabase (tabela plantas2)
  const plantas = [
    { name: "Grama Esmeralda", price: "R$ 15/m²", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2013/08/Grama-esmeralda-paisagismo.jpg&w=120&h=120&fit=cover&output=webp", fallback: "🌱", selected: true },
    { name: "Guaimbé", price: "R$ 80/un", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2011/05/philodendron_bipinnatifidum.jpg&w=120&h=120&fit=cover&output=webp", fallback: "🌿", selected: true },
    { name: "Buxinho", price: "R$ 45/un", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2013/08/buxinho.jpg&w=120&h=120&fit=cover&output=webp", fallback: "🌳", selected: false },
    { name: "Lavanda", price: "R$ 22/un", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2011/05/lavandula_sp.jpg&w=120&h=120&fit=cover&output=webp", fallback: "💜", selected: false },
    { name: "Azaléia", price: "R$ 35/un", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2011/05/rhododendron_simsii.jpg&w=120&h=120&fit=cover&output=webp", fallback: "🌸", selected: false },
    { name: "Ipê-amarelo", price: "R$ 120/un", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2025/03/handroanthus-albus-featured.jpg&w=120&h=120&fit=cover&output=webp", fallback: "🌼", selected: false },
  ];

  return (
    <div className="relative max-w-3xl mx-auto">
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 bg-white">
        {/* Browser bar */}
        <div className="bg-neutral-100 border-b border-neutral-200 px-3 py-2 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 mx-2 sm:mx-4 bg-white rounded-md px-2 sm:px-3 py-1 text-[10px] sm:text-[11px] text-neutral-500 flex items-center gap-1.5 border border-neutral-200 truncate">
            <Lock size={10} className="text-emerald-500 flex-shrink-0" />
            <span className="truncate">jardinei.com/propostas/nova</span>
          </div>
        </div>

        {/* App content */}
        <div className="bg-white">
          <div className="px-4 md:px-6 py-4 border-b border-neutral-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm md:text-base font-semibold text-neutral-900">Nova Proposta</h3>
              <p className="text-[11px] text-neutral-500">Monte em 3 minutos</p>
            </div>
            <div className="flex gap-2">
              <button className="text-[11px] px-3 py-1.5 rounded-lg border border-neutral-200 text-neutral-600">Rascunho</button>
              <button className="text-[11px] px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-semibold">Enviar</button>
            </div>
          </div>

          <div className="grid md:grid-cols-5 gap-4 p-4 md:p-6">
            {/* Left: Search plants */}
            <div className="md:col-span-3">
              <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold mb-2">
                Catálogo · 800+ plantas
              </p>
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <div className="w-full bg-neutral-50 border border-neutral-200 rounded-lg pl-9 pr-3 py-2 text-xs text-neutral-400">
                  Buscar planta ou serviço...
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {plantas.map((p, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-2.5 border transition-all ${
                      p.selected
                        ? "bg-emerald-50 border-emerald-500 border-2"
                        : "bg-white border-neutral-200"
                    }`}
                  >
                    <div className="aspect-square rounded-lg bg-gradient-to-br from-emerald-50 to-neutral-100 overflow-hidden mb-2 flex items-center justify-center text-3xl">
                      <img
                        src={p.img}
                        alt={p.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.style.display = "none";
                          if (target.parentElement) target.parentElement.innerText = p.fallback;
                        }}
                      />
                    </div>
                    <p className="text-[10px] font-semibold text-neutral-900 leading-tight truncate">{p.name}</p>
                    <p className="text-[10px] text-emerald-600 font-medium">{p.price}</p>
                    {p.selected && (
                      <div className="mt-1 text-[9px] text-emerald-600 font-semibold flex items-center gap-0.5">
                        ✓ Adicionada
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Proposal summary */}
            <div className="md:col-span-2 md:border-l md:border-neutral-100 md:pl-4">
              <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold mb-2">
                Sua proposta
              </p>

              <div className="space-y-2 mb-3">
                <div className="bg-neutral-50 rounded-lg p-2.5">
                  <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Cliente</p>
                  <p className="text-xs font-semibold text-neutral-900">Rafaela Santos</p>
                </div>

                <div className="space-y-1.5">
                  {[
                    { name: "Implantação de Jardim", qty: "1", price: "1.800", img: "https://wsrv.nl/?url=https://cdn.guiase.net/wp-content/uploads/sites/1210/2019/02/Turf-Page-Section-shutterstock_585101671-1080x675.jpg&w=64&h=64&fit=cover&output=webp" },
                    { name: "Grama Esmeralda", qty: "50m²", price: "750", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2013/08/Grama-esmeralda-paisagismo.jpg&w=64&h=64&fit=cover&output=webp" },
                    { name: "Guaimbé", qty: "4 un", price: "320", img: "https://wsrv.nl/?url=https://www.jardineiro.net/wp-content/uploads/2011/05/philodendron_bipinnatifidum.jpg&w=64&h=64&fit=cover&output=webp" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white border border-neutral-100 rounded-lg p-2">
                      <img src={item.img} alt={item.name} loading="lazy" className="w-7 h-7 rounded-md object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-neutral-900 truncate">{item.name}</p>
                        <p className="text-[9px] text-neutral-400">{item.qty}</p>
                      </div>
                      <p className="text-[10px] font-bold text-neutral-900">R$ {item.price}</p>
                    </div>
                  ))}
                </div>

                <button className="w-full border-2 border-dashed border-neutral-200 rounded-lg py-1.5 flex items-center justify-center gap-1 text-neutral-400">
                  <Plus size={12} />
                  <span className="text-[10px] font-medium">Adicionar item</span>
                </button>
              </div>

              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-3 text-white">
                <p className="text-[10px] opacity-90 uppercase tracking-wider font-semibold">Total</p>
                <p className="text-2xl font-bold">R$ 2.870</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating annotation */}
      <div className="hidden md:block absolute -top-4 -left-6 lg:-left-12 z-10">
        <div className="bg-emerald-500 text-white rounded-xl shadow-lg px-3 py-2">
          <p className="text-xs font-bold">🌱 Catálogo pronto</p>
          <p className="text-[10px] opacity-90">Escolha e pronto</p>
        </div>
      </div>
    </div>
  );
});
