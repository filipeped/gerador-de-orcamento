import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useProposals } from "@/contexts/ProposalsContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  Eye,
  AlertTriangle,
  Calculator,
  Percent,
  Wallet,
  PiggyBank,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function Relatorios() {
  const { proposals } = useProposals();
  const [costPercentage, setCostPercentage] = useState(40); // Custo medio padrao de 40%

  // Calculate metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    // This month's proposals
    const thisMonthProposals = proposals.filter((p) => {
      const date = new Date(p.createdAt);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    // Last month's proposals
    const lastMonthProposals = proposals.filter((p) => {
      const date = new Date(p.createdAt);
      return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
    });

    // Approved proposals
    const approvedProposals = proposals.filter((p) => p.status === "approved");
    const thisMonthApproved = thisMonthProposals.filter((p) => p.status === "approved");
    const lastMonthApproved = lastMonthProposals.filter((p) => p.status === "approved");

    // Revenue (total of approved proposals)
    const totalRevenue = approvedProposals.reduce((sum, p) => sum + p.total, 0);
    const thisMonthRevenue = thisMonthApproved.reduce((sum, p) => sum + p.total, 0);
    const lastMonthRevenue = lastMonthApproved.reduce((sum, p) => sum + p.total, 0);

    // Conversion rate
    const conversionRate = proposals.length > 0
      ? (approvedProposals.length / proposals.length) * 100
      : 0;
    const thisMonthConversion = thisMonthProposals.length > 0
      ? (thisMonthApproved.length / thisMonthProposals.length) * 100
      : 0;
    const lastMonthConversion = lastMonthProposals.length > 0
      ? (lastMonthApproved.length / lastMonthProposals.length) * 100
      : 0;

    // Average ticket
    const avgTicket = approvedProposals.length > 0
      ? totalRevenue / approvedProposals.length
      : 0;

    return {
      totalProposals: proposals.length,
      thisMonthProposals: thisMonthProposals.length,
      lastMonthProposals: lastMonthProposals.length,
      proposalsGrowth: lastMonthProposals.length > 0
        ? ((thisMonthProposals.length - lastMonthProposals.length) / lastMonthProposals.length) * 100
        : 0,

      totalRevenue,
      thisMonthRevenue,
      lastMonthRevenue,
      revenueGrowth: lastMonthRevenue > 0
        ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
        : 0,

      conversionRate,
      thisMonthConversion,
      lastMonthConversion,
      conversionGrowth: lastMonthConversion > 0
        ? thisMonthConversion - lastMonthConversion
        : 0,

      avgTicket,
      approvedCount: approvedProposals.length,
    };
  }, [proposals]);

  // Calcular lucro estimado
  const profitMetrics = useMemo(() => {
    const approvedProposals = proposals.filter((p) => p.status === "approved");
    const totalRevenue = approvedProposals.reduce((sum, p) => sum + p.total, 0);
    const estimatedCost = totalRevenue * (costPercentage / 100);
    const estimatedProfit = totalRevenue - estimatedCost;
    const profitMargin = totalRevenue > 0 ? (estimatedProfit / totalRevenue) * 100 : 0;

    // Calcular por proposta
    const proposalsProfits = approvedProposals.map((p) => {
      const cost = p.total * (costPercentage / 100);
      const profit = p.total - cost;
      return {
        id: p.id,
        title: p.title,
        client: p.client.name,
        revenue: p.total,
        cost,
        profit,
        margin: ((p.total - cost) / p.total) * 100,
      };
    }).sort((a, b) => b.profit - a.profit);

    return {
      totalRevenue,
      estimatedCost,
      estimatedProfit,
      profitMargin,
      proposalsProfits: proposalsProfits.slice(0, 5), // Top 5 propostas mais lucrativas
    };
  }, [proposals, costPercentage]);

  // Monthly data for charts (last 6 months)
  const monthlyData = useMemo(() => {
    const months: { month: string; propostas: number; aprovadas: number; faturamento: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.toLocaleDateString("pt-BR", { month: "short" });
      const year = date.getFullYear();
      const monthNum = date.getMonth();

      const monthProposals = proposals.filter((p) => {
        const pDate = new Date(p.createdAt);
        return pDate.getMonth() === monthNum && pDate.getFullYear() === year;
      });

      const approvedProposals = monthProposals.filter((p) => p.status === "approved");
      const revenue = approvedProposals.reduce((sum, p) => sum + p.total, 0);

      months.push({
        month: month.charAt(0).toUpperCase() + month.slice(1).replace(".", ""),
        propostas: monthProposals.length,
        aprovadas: approvedProposals.length,
        faturamento: revenue,
      });
    }

    return months;
  }, [proposals]);

  // Status distribution for pie chart
  const statusData = useMemo(() => {
    const statusCount = {
      draft: 0,
      sent: 0,
      viewed: 0,
      approved: 0,
      expired: 0,
    };

    proposals.forEach((p) => {
      statusCount[p.status]++;
    });

    return [
      { name: "Rascunho", value: statusCount.draft, color: "#a3a3a3" },
      { name: "Enviada", value: statusCount.sent, color: "#86efac" },
      { name: "Visualizada", value: statusCount.viewed, color: "#4ade80" },
      { name: "Aprovada", value: statusCount.approved, color: "#16a34a" },
      { name: "Expirada", value: statusCount.expired, color: "#d4d4d4" },
    ].filter((s) => s.value > 0);
  }, [proposals]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const MetricCard = ({
    title,
    value,
    change,
    icon: Icon,
    prefix = "",
    suffix = "",
  }: {
    title: string;
    value: number | string;
    change?: number;
    icon: React.ElementType;
    prefix?: string;
    suffix?: string;
  }) => (
    <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold">
            {prefix}{typeof value === "number" ? value.toLocaleString("pt-BR") : value}{suffix}
          </p>
          {change !== undefined && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-sm",
              change >= 0 ? "text-green-600" : "text-red-600"
            )}>
              {change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{change >= 0 ? "+" : ""}{change.toFixed(1)}% vs mês anterior</span>
            </div>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="text-primary" size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="pb-6">
          <p className="text-xs font-medium text-emerald-600 mb-0.5">Relatorios</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Seu Desempenho
          </h1>
        </header>

      {/* Metrics Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Propostas este mês"
          value={metrics.thisMonthProposals}
          change={metrics.proposalsGrowth}
          icon={FileText}
        />
        <MetricCard
          title="Faturamento este mês"
          value={formatCurrency(metrics.thisMonthRevenue)}
          change={metrics.revenueGrowth}
          icon={DollarSign}
        />
        <MetricCard
          title="Taxa de Conversão"
          value={metrics.conversionRate.toFixed(1)}
          suffix="%"
          change={metrics.conversionGrowth}
          icon={CheckCircle}
        />
        <MetricCard
          title="Ticket Médio"
          value={formatCurrency(metrics.avgTicket)}
          icon={TrendingUp}
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
          <h2 className="font-semibold mb-4">Faturamento Mensal</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), "Faturamento"]}
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="faturamento" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
          <h2 className="font-semibold mb-4">Status das Propostas</h2>
          {statusData.length > 0 ? (
            <>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [value, name]}
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {statusData.map((status) => (
                  <div key={status.name} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: status.color }}
                    />
                    <span className="text-muted-foreground">{status.name}</span>
                    <span className="font-medium ml-auto">{status.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <p>Nenhuma proposta ainda</p>
            </div>
          )}
        </div>
      </div>

      {/* Proposals Trend */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 mb-8">
        <h2 className="font-semibold mb-4">Evolução de Propostas</h2>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="propostas"
                name="Enviadas"
                stroke="#86efac"
                strokeWidth={2}
                dot={{ fill: "#86efac", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="aprovadas"
                name="Aprovadas"
                stroke="#16a34a"
                strokeWidth={2}
                dot={{ fill: "#16a34a", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Calculadora de Lucro */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
            <Calculator className="text-primary" size={24} />
          </div>
          <div>
            <h2 className="font-semibold">Calculadora de Lucro</h2>
            <p className="text-sm text-muted-foreground">Estime sua margem de lucro baseada no custo medio</p>
          </div>
        </div>

        {/* Cost Slider */}
        <div className="mb-6 p-4 bg-muted/50 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <Percent size={16} className="text-muted-foreground" />
              Custo Medio (% do valor)
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={costPercentage}
                onChange={(e) => setCostPercentage(Math.min(100, Math.max(0, Number(e.target.value))))}
                className="w-20 h-8 text-center font-bold"
                min={0}
                max={100}
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={costPercentage}
            onChange={(e) => setCostPercentage(Number(e.target.value))}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Profit Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-verde-50 rounded-xl border border-verde-100">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign size={18} className="text-verde-600" />
              <span className="text-sm text-verde-600 font-medium">Faturamento</span>
            </div>
            <p className="text-xl font-bold text-verde-700">
              {formatCurrency(profitMetrics.totalRevenue)}
            </p>
          </div>

          <div className="p-4 bg-muted rounded-xl border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={18} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-medium">Custo Estimado</span>
            </div>
            <p className="text-xl font-bold text-foreground">
              {formatCurrency(profitMetrics.estimatedCost)}
            </p>
          </div>

          <div className="p-4 bg-verde-100 rounded-xl border border-verde-200">
            <div className="flex items-center gap-2 mb-2">
              <PiggyBank size={18} className="text-verde-700" />
              <span className="text-sm text-verde-700 font-medium">Lucro Estimado</span>
            </div>
            <p className="text-xl font-bold text-verde-800">
              {formatCurrency(profitMetrics.estimatedProfit)}
            </p>
          </div>

          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={18} className="text-primary" />
              <span className="text-sm text-primary font-medium">Margem de Lucro</span>
            </div>
            <p className="text-xl font-bold text-primary">
              {profitMetrics.profitMargin.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Top Profitable Proposals */}
        {profitMetrics.proposalsProfits.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">
              Top 5 Propostas Mais Lucrativas
            </h3>
            <div className="space-y-2">
              {profitMetrics.proposalsProfits.map((p, index) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                      index === 0 ? "bg-yellow-400 text-yellow-900" :
                      index === 1 ? "bg-gray-300 text-gray-700" :
                      index === 2 ? "bg-amber-600 text-amber-100" :
                      "bg-muted text-muted-foreground"
                    )}>
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{p.client}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {p.title}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(p.profit)}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.margin.toFixed(1)}% de margem
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-verde-50 flex items-center justify-center">
            <FileText className="text-verde-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total de Propostas</p>
            <p className="text-xl font-bold">{metrics.totalProposals}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-verde-100 flex items-center justify-center">
            <CheckCircle className="text-verde-700" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Aprovadas</p>
            <p className="text-xl font-bold">{metrics.approvedCount}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-verde-100 flex items-center justify-center">
            <DollarSign className="text-verde-700" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Faturamento Total</p>
            <p className="text-xl font-bold">{formatCurrency(metrics.totalRevenue)}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-verde-50 flex items-center justify-center">
            <TrendingUp className="text-verde-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Ticket Médio</p>
            <p className="text-xl font-bold">{formatCurrency(metrics.avgTicket)}</p>
          </div>
        </div>
      </div>

      <div className="h-6" />
      </div>
    </DashboardLayout>
  );
}
