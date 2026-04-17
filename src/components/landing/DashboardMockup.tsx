import { memo } from "react";
import { Check, Clock, TrendingUp, DollarSign, Lock } from "lucide-react";

export const DashboardMockup = memo(function DashboardMockup() {
  const propostas = [
    { client: "Rafaela Santos", value: "R$ 2.870", status: "aprovada", time: "há 2h" },
    { client: "Marcos Silva", value: "R$ 4.500", status: "aprovada", time: "há 6h" },
    { client: "Ana Costa", value: "R$ 1.250", status: "visualizada", time: "há 1d" },
    { client: "Pedro Almeida", value: "R$ 3.100", status: "aprovada", time: "há 2d" },
    { client: "Juliana Mendes", value: "R$ 890", status: "aguardando", time: "há 3d" },
  ];

  const statusMap = {
    aprovada: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", label: "Aprovada", icon: Check },
    visualizada: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", label: "Visualizada", icon: Clock },
    aguardando: { bg: "bg-neutral-100", text: "text-neutral-600", border: "border-neutral-200", label: "Aguardando", icon: Clock },
  };

  return (
    <div className="relative max-w-3xl mx-auto">
      {/* Browser chrome */}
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
            <span className="truncate">jardinei.com/propostas</span>
          </div>
        </div>

        {/* App content */}
        <div className="bg-neutral-50 p-3 md:p-6">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 md:mb-5">
            <div className="bg-white rounded-xl p-2 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <TrendingUp size={12} className="text-emerald-600" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-neutral-500 uppercase tracking-wider font-semibold truncate">Aprovadas</p>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-neutral-900">12</p>
              <p className="text-[9px] sm:text-[10px] text-emerald-600 font-medium truncate">+4 essa semana</p>
            </div>
            <div className="bg-white rounded-xl p-2 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Clock size={12} className="text-amber-600" />
                </div>
                <p className="text-[9px] sm:text-[10px] text-neutral-500 uppercase tracking-wider font-semibold truncate">Pendentes</p>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-neutral-900">5</p>
              <p className="text-[9px] sm:text-[10px] text-neutral-400 truncate">aguardando</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-2 sm:p-3 text-white">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                  <DollarSign size={12} />
                </div>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold opacity-90 truncate">Faturou</p>
              </div>
              <p className="text-lg sm:text-xl md:text-2xl font-bold">R$ 24.5k</p>
              <p className="text-[9px] sm:text-[10px] opacity-90 font-medium">esse mês</p>
            </div>
          </div>

          {/* Propostas list */}
          <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-900">Propostas recentes</h3>
              <span className="text-[10px] text-neutral-400">{propostas.length} itens</span>
            </div>
            <div className="divide-y divide-neutral-100">
              {propostas.map((p, i) => {
                const s = statusMap[p.status as keyof typeof statusMap];
                const Icon = s.icon;
                return (
                  <div key={i} className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-neutral-50 transition-colors">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[10px] sm:text-xs font-bold text-emerald-700 flex-shrink-0">
                      {p.client.split(" ").map(n => n[0]).join("").substring(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 truncate">{p.client}</p>
                      <p className="text-[10px] text-neutral-500">{p.time}</p>
                    </div>
                    <div className={`hidden sm:flex items-center gap-1 ${s.bg} ${s.text} ${s.border} border rounded-full px-2 py-0.5`}>
                      <Icon size={10} strokeWidth={2.5} />
                      <span className="text-[9px] font-semibold">{s.label}</span>
                    </div>
                    <div className={`sm:hidden flex items-center justify-center ${s.bg} ${s.text} ${s.border} border rounded-full w-5 h-5 flex-shrink-0`}>
                      <Icon size={10} strokeWidth={2.5} />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-neutral-900 min-w-[55px] sm:min-w-[70px] text-right">{p.value}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Floating annotation */}
      <div className="hidden md:block absolute -top-4 -right-6 lg:-right-10 z-10">
        <div className="bg-emerald-500 text-white rounded-xl shadow-lg px-3 py-2">
          <p className="text-xs font-bold">✨ Seu painel</p>
          <p className="text-[10px] opacity-90">Tudo num lugar só</p>
        </div>
      </div>
    </div>
  );
});
