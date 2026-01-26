import { useState, useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  Users,
  Calculator,
  Target,
  Zap,
  Rocket,
  Star,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

// Preços dos planos
const PRICES = {
  startMensal: 67,
  startAnual: 684, // R$ 57/mês
  promaxMensal: 87,
  promaxAnual: 888, // R$ 74/mês
};

// Cenários pré-definidos
const SCENARIOS = {
  conservador: {
    name: "Conservador",
    icon: Target,
    startMensal: 30,
    startAnual: 15,
    promaxMensal: 15,
    promaxAnual: 5,
    novosClientesDia: 1,
    churn: 5,
  },
  moderado: {
    name: "Moderado",
    icon: TrendingUp,
    startMensal: 100,
    startAnual: 50,
    promaxMensal: 50,
    promaxAnual: 30,
    novosClientesDia: 3,
    churn: 4,
  },
  otimista: {
    name: "Otimista",
    icon: Zap,
    startMensal: 250,
    startAnual: 100,
    promaxMensal: 120,
    promaxAnual: 80,
    novosClientesDia: 5,
    churn: 3,
  },
  sonho: {
    name: "Sonho",
    icon: Rocket,
    startMensal: 600,
    startAnual: 300,
    promaxMensal: 350,
    promaxAnual: 150,
    novosClientesDia: 8,
    churn: 2,
  },
};


export default function AdminProjecao() {
  // Estados dos inputs
  const [startMensal, setStartMensal] = useState(50);
  const [startAnual, setStartAnual] = useState(20);
  const [promaxMensal, setPromaxMensal] = useState(30);
  const [promaxAnual, setPromaxAnual] = useState(10);
  const [novosClientesDia, setNovosClientesDia] = useState(2);
  const [churn, setChurn] = useState(5);

  // Aplicar cenário
  const applyScenario = (scenario: keyof typeof SCENARIOS) => {
    const s = SCENARIOS[scenario];
    setStartMensal(s.startMensal);
    setStartAnual(s.startAnual);
    setPromaxMensal(s.promaxMensal);
    setPromaxAnual(s.promaxAnual);
    setNovosClientesDia(s.novosClientesDia);
    setChurn(s.churn);
  };

  // Cálculos derivados
  const metrics = useMemo(() => {
    // Receitas mensais por categoria
    const receitaStartMensal = startMensal * PRICES.startMensal;
    const receitaStartAnual = (startAnual * PRICES.startAnual) / 12;
    const receitaPromaxMensal = promaxMensal * PRICES.promaxMensal;
    const receitaPromaxAnual = (promaxAnual * PRICES.promaxAnual) / 12;

    // MRR total
    const mrr = receitaStartMensal + receitaStartAnual + receitaPromaxMensal + receitaPromaxAnual;

    // ARR
    const arr = mrr * 12;

    // Total de clientes
    const totalClientes = startMensal + startAnual + promaxMensal + promaxAnual;

    // Ticket médio
    const ticketMedio = totalClientes > 0 ? mrr / totalClientes : 0;

    return {
      mrr,
      arr,
      totalClientes,
      ticketMedio,
      receitaStartMensal,
      receitaStartAnual,
      receitaPromaxMensal,
      receitaPromaxAnual,
    };
  }, [startMensal, startAnual, promaxMensal, promaxAnual]);

  // Projeção 12 meses
  const projectionData = useMemo(() => {
    const data = [];
    let clientesAtuais = metrics.totalClientes;
    let mrrAtual = metrics.mrr;

    const ticketMedioNovo = metrics.ticketMedio > 0 ? metrics.ticketMedio : 67; // fallback

    for (let i = 0; i <= 12; i++) {
      const monthName = i === 0 ? "Atual" : `Mês ${i}`;

      data.push({
        month: monthName,
        mrr: Math.round(mrrAtual),
        clientes: Math.round(clientesAtuais),
      });

      if (i < 12) {
        // Novos clientes no mês (30 dias)
        const novosNoMes = novosClientesDia * 30;

        // Clientes perdidos pelo churn
        const clientesPerdidos = Math.round(clientesAtuais * (churn / 100));

        // Atualizar para próximo mês
        clientesAtuais = clientesAtuais + novosNoMes - clientesPerdidos;
        clientesAtuais = Math.max(0, clientesAtuais);

        // MRR proporcional aos clientes
        mrrAtual = clientesAtuais * ticketMedioNovo;
      }
    }

    return data;
  }, [metrics, novosClientesDia, churn]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
              <Calculator className="w-7 h-7 text-emerald-600" />
              Projeção de Receita
            </h1>
            <p className="text-neutral-500">
              Simule diferentes cenários financeiros
            </p>
          </div>

          {/* Cenários Rápidos */}
          <div className="flex flex-wrap gap-2">
            {Object.entries(SCENARIOS).map(([key, scenario]) => {
              const Icon = scenario.icon;
              return (
                <Button
                  key={key}
                  variant="outline"
                  size="sm"
                  onClick={() => applyScenario(key as keyof typeof SCENARIOS)}
                  className="gap-1.5"
                >
                  <Icon className="w-4 h-4" />
                  {scenario.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg shadow-emerald-500/20">
            <div className="flex items-center justify-between">
              <span className="text-emerald-100 text-sm font-medium">MRR</span>
              <TrendingUp className="w-5 h-5 text-emerald-200" />
            </div>
            <p className="text-2xl lg:text-3xl font-bold mt-2">
              {formatCurrency(metrics.mrr)}
            </p>
            <p className="text-emerald-200 text-xs mt-1">Receita Mensal Recorrente</p>
          </div>

          <div className="bg-white rounded-xl border shadow-sm p-4">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500 text-sm font-medium">ARR</span>
              <Star className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-2xl lg:text-3xl font-bold text-neutral-900 mt-2">
              {formatCurrency(metrics.arr)}
            </p>
            <p className="text-neutral-400 text-xs mt-1">Receita Anual Recorrente</p>
          </div>

          <div className="bg-white rounded-xl border shadow-sm p-4">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500 text-sm font-medium">Ticket Médio</span>
              <DollarSign className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-2xl lg:text-3xl font-bold text-neutral-900 mt-2">
              {formatCurrency(metrics.ticketMedio)}
            </p>
            <p className="text-neutral-400 text-xs mt-1">Valor médio por cliente</p>
          </div>

          <div className="bg-white rounded-xl border shadow-sm p-4">
            <div className="flex items-center justify-between">
              <span className="text-neutral-500 text-sm font-medium">Clientes</span>
              <Users className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-2xl lg:text-3xl font-bold text-neutral-900 mt-2">
              {metrics.totalClientes}
            </p>
            <p className="text-neutral-400 text-xs mt-1">Total de assinantes</p>
          </div>
        </div>

        {/* Gráfico de Projeção */}
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-1">
            Projeção 12 Meses
          </h3>
          <p className="text-sm text-neutral-500 mb-4">
            Considerando {novosClientesDia} novos clientes/dia e {churn}% de churn mensal
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectionData}>
                <defs>
                  <linearGradient id="projGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === "mrr" ? formatCurrency(value) : value,
                    name === "mrr" ? "MRR" : "Clientes",
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="mrr"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#projGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Resumo da projeção */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t">
            <div className="text-center">
              <p className="text-sm text-neutral-500">Hoje</p>
              <p className="text-lg font-bold text-neutral-900">
                {formatCurrency(projectionData[0]?.mrr || 0)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-neutral-500">Em 3 meses</p>
              <p className="text-lg font-bold text-neutral-900">
                {formatCurrency(projectionData[3]?.mrr || 0)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-neutral-500">Em 6 meses</p>
              <p className="text-lg font-bold text-neutral-900">
                {formatCurrency(projectionData[6]?.mrr || 0)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-emerald-600">Em 12 meses</p>
              <p className="text-lg font-bold text-emerald-600">
                {formatCurrency(projectionData[12]?.mrr || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Simulador + Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Simulador */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">
              Simulador
            </h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Start Mensal <span className="text-neutral-400">(R$ 67)</span></span>
                  <span className="text-sm font-bold text-emerald-600">{startMensal}</span>
                </div>
                <Slider value={[startMensal]} onValueChange={(v) => setStartMensal(v[0])} min={0} max={500} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Start Anual <span className="text-neutral-400">(R$ 57)</span></span>
                  <span className="text-sm font-bold text-emerald-600">{startAnual}</span>
                </div>
                <Slider value={[startAnual]} onValueChange={(v) => setStartAnual(v[0])} min={0} max={200} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">ProMax Mensal <span className="text-neutral-400">(R$ 87)</span></span>
                  <span className="text-sm font-bold text-emerald-600">{promaxMensal}</span>
                </div>
                <Slider value={[promaxMensal]} onValueChange={(v) => setPromaxMensal(v[0])} min={0} max={500} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">ProMax Anual <span className="text-neutral-400">(R$ 74)</span></span>
                  <span className="text-sm font-bold text-emerald-600">{promaxAnual}</span>
                </div>
                <Slider value={[promaxAnual]} onValueChange={(v) => setPromaxAnual(v[0])} min={0} max={200} />
              </div>
            </div>

                      </div>

          {/* Breakdown */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-6">
              Breakdown por Plano
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-600">Start Mensal ({startMensal}×R$67)</span>
                <span className="font-semibold">{formatCurrency(metrics.receitaStartMensal)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-600">Start Anual ({startAnual}×R$57)</span>
                <span className="font-semibold">{formatCurrency(metrics.receitaStartAnual)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-600">ProMax Mensal ({promaxMensal}×R$87)</span>
                <span className="font-semibold">{formatCurrency(metrics.receitaPromaxMensal)}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-neutral-600">ProMax Anual ({promaxAnual}×R$74)</span>
                <span className="font-semibold">{formatCurrency(metrics.receitaPromaxAnual)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between p-4 bg-neutral-900 rounded-lg mt-6">
              <span className="font-medium text-white">Total MRR</span>
              <span className="text-2xl font-bold text-emerald-400">
                {formatCurrency(metrics.mrr)}
              </span>
            </div>

            {/* Resumo */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-center p-3 bg-emerald-50 rounded-lg">
                <p className="text-sm text-neutral-600">Start</p>
                <p className="text-lg font-bold text-emerald-600">
                  {formatCurrency(metrics.receitaStartMensal + metrics.receitaStartAnual)}
                </p>
              </div>
              <div className="text-center p-3 bg-emerald-50 rounded-lg">
                <p className="text-sm text-neutral-600">ProMax</p>
                <p className="text-lg font-bold text-emerald-600">
                  {formatCurrency(metrics.receitaPromaxMensal + metrics.receitaPromaxAnual)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
