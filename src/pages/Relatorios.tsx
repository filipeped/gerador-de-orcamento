import { useMemo } from "react";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Relatorios() {
  const { proposals } = useProposals();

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
      { name: "Rascunho", value: statusCount.draft, color: "#94a3b8" },
      { name: "Enviada", value: statusCount.sent, color: "#f59e0b" },
      { name: "Visualizada", value: statusCount.viewed, color: "#3b82f6" },
      { name: "Aprovada", value: statusCount.approved, color: "#10b981" },
      { name: "Expirada", value: statusCount.expired, color: "#ef4444" },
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Relatórios</h1>
        <p className="text-muted-foreground">Acompanhe o desempenho do seu negócio</p>
      </div>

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
                <Bar dataKey="faturamento" fill="#10b981" radius={[4, 4, 0, 0]} />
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
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="aprovadas"
                name="Aprovadas"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
            <FileText className="text-slate-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total de Propostas</p>
            <p className="text-xl font-bold">{metrics.totalProposals}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
            <CheckCircle className="text-green-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Aprovadas</p>
            <p className="text-xl font-bold">{metrics.approvedCount}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <DollarSign className="text-blue-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Faturamento Total</p>
            <p className="text-xl font-bold">{formatCurrency(metrics.totalRevenue)}</p>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
            <TrendingUp className="text-amber-600" size={20} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Ticket Médio</p>
            <p className="text-xl font-bold">{formatCurrency(metrics.avgTicket)}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
