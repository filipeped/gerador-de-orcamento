import { useState, useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  Users,
  Calculator,
  Target,
  Zap,
  Rocket,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

// Preços dos planos (valor mensal equivalente)
const PRICES = {
  startMensal: 67,
  startAnual: 57,
  promaxMensal: 87,
  promaxAnual: 74,
};

// Cenários pré-definidos
const SCENARIOS = {
  conservador: { name: "Conservador", icon: Target, startMensal: 30, startAnual: 15, promaxMensal: 15, promaxAnual: 5 },
  moderado: { name: "Moderado", icon: TrendingUp, startMensal: 100, startAnual: 50, promaxMensal: 50, promaxAnual: 30 },
  otimista: { name: "Otimista", icon: Zap, startMensal: 250, startAnual: 100, promaxMensal: 120, promaxAnual: 80 },
  sonho: { name: "Sonho", icon: Rocket, startMensal: 600, startAnual: 300, promaxMensal: 350, promaxAnual: 150 },
};

export default function AdminProjecao() {
  const [startMensal, setStartMensal] = useState(30);
  const [startAnual, setStartAnual] = useState(15);
  const [promaxMensal, setPromaxMensal] = useState(15);
  const [promaxAnual, setPromaxAnual] = useState(5);

  const applyScenario = (scenario: keyof typeof SCENARIOS) => {
    const s = SCENARIOS[scenario];
    setStartMensal(s.startMensal);
    setStartAnual(s.startAnual);
    setPromaxMensal(s.promaxMensal);
    setPromaxAnual(s.promaxAnual);
  };

  const metrics = useMemo(() => {
    const receitaStartMensal = startMensal * PRICES.startMensal;
    const receitaStartAnual = startAnual * PRICES.startAnual;
    const receitaPromaxMensal = promaxMensal * PRICES.promaxMensal;
    const receitaPromaxAnual = promaxAnual * PRICES.promaxAnual;
    const mrr = receitaStartMensal + receitaStartAnual + receitaPromaxMensal + receitaPromaxAnual;

    return {
      mrr,
      arr: mrr * 12,
      totalClientes: startMensal + startAnual + promaxMensal + promaxAnual,
      ticketMedio: (startMensal + startAnual + promaxMensal + promaxAnual) > 0 ? mrr / (startMensal + startAnual + promaxMensal + promaxAnual) : 0,
      receitaStartMensal,
      receitaStartAnual,
      receitaPromaxMensal,
      receitaPromaxAnual,
    };
  }, [startMensal, startAnual, promaxMensal, promaxAnual]);

  const fmt = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Calculator className="w-6 h-6 text-emerald-600" />
            </div>
            <h1 className="text-xl font-bold text-neutral-900">Projeção Financeira</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SCENARIOS).map(([key, s]) => (
              <Button key={key} variant="outline" size="sm" onClick={() => applyScenario(key as keyof typeof SCENARIOS)} className="gap-1.5">
                <s.icon className="w-4 h-4" />
                {s.name}
              </Button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-emerald-100 text-sm">MRR</span>
              <TrendingUp className="w-5 h-5 text-emerald-200" />
            </div>
            <p className="text-2xl font-bold">{fmt(metrics.mrr)}</p>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-neutral-500 text-sm">ARR</span>
              <DollarSign className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-2xl font-bold text-neutral-900">{fmt(metrics.arr)}</p>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-neutral-500 text-sm">Ticket Médio</span>
              <DollarSign className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-2xl font-bold text-neutral-900">{fmt(metrics.ticketMedio)}</p>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-neutral-500 text-sm">Clientes</span>
              <Users className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-2xl font-bold text-neutral-900">{metrics.totalClientes}</p>
          </div>
        </div>

        {/* Simulador + Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">Simulador</h3>
            <div className="space-y-6">
              {[
                { label: "Start Mensal", price: 67, value: startMensal, set: setStartMensal, max: 500 },
                { label: "Start Anual", price: 57, value: startAnual, set: setStartAnual, max: 200 },
                { label: "ProMax Mensal", price: 87, value: promaxMensal, set: setPromaxMensal, max: 500 },
                { label: "ProMax Anual", price: 74, value: promaxAnual, set: setPromaxAnual, max: 200 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">{item.label} <span className="text-neutral-400">(R$ {item.price})</span></span>
                    <span className="text-sm font-bold text-emerald-600">{item.value}</span>
                  </div>
                  <Slider value={[item.value]} onValueChange={(v) => item.set(v[0])} min={0} max={item.max} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">Receita por Plano</h3>
            <div className="space-y-3">
              {[
                { label: "Start Mensal", value: metrics.receitaStartMensal },
                { label: "Start Anual", value: metrics.receitaStartAnual },
                { label: "ProMax Mensal", value: metrics.receitaPromaxMensal },
                { label: "ProMax Anual", value: metrics.receitaPromaxAnual },
              ].map((item) => (
                <div key={item.label} className="flex justify-between py-3 border-b">
                  <span className="text-neutral-600">{item.label}</span>
                  <span className="font-semibold">{fmt(item.value)}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-4 bg-neutral-900 rounded-lg mt-6">
              <span className="font-medium text-white">Total MRR</span>
              <span className="text-2xl font-bold text-emerald-400">{fmt(metrics.mrr)}</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
