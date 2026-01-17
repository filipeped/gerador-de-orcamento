import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProposals } from "@/contexts/ProposalsContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase } from "@/lib/supabase";
import {
  FileText,
  Plus,
  TrendingUp,
  DollarSign,
  ChevronRight,
  Eye,
  CheckCircle,
  Send,
  Clock,
  Users,
  Calendar,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PeriodFilter = "hoje" | "7dias" | "30dias" | "total";

export default function Dashboard() {
  const { user } = useAuth();
  const { proposals, isLoading: proposalsLoading } = useProposals();
  const [period, setPeriod] = useState<PeriodFilter>("30dias");
  const [clientsCount, setClientsCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const periods: { value: PeriodFilter; label: string }[] = [
    { value: "hoje", label: "Hoje" },
    { value: "7dias", label: "7 dias" },
    { value: "30dias", label: "30 dias" },
    { value: "total", label: "Total" },
  ];

  // Fetch additional stats
  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

      try {
        // Fetch clients count
        const { count: clients } = await getSupabase()
          .from("clients")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);

        // Fetch upcoming events count
        const today = new Date().toISOString().split("T")[0];
        const { count: events } = await getSupabase()
          .from("events")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gte("date", today);

        setClientsCount(clients || 0);
        setEventsCount(events || 0);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  // Filter proposals by period
  const getFilteredProposals = () => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return proposals.filter((p) => {
      const createdAt = new Date(p.createdAt);

      switch (period) {
        case "hoje":
          return createdAt >= startOfToday;
        case "7dias":
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return createdAt >= sevenDaysAgo;
        case "30dias":
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return createdAt >= thirtyDaysAgo;
        case "total":
        default:
          return true;
      }
    });
  };

  const filteredProposals = getFilteredProposals();

  // Calculate stats
  const totalProposals = filteredProposals.length;
  const approvedProposals = filteredProposals.filter((p) => p.status === "approved");
  const pendingProposals = filteredProposals.filter((p) => ["sent", "viewed"].includes(p.status));
  const viewedProposals = filteredProposals.filter((p) => p.status === "viewed");

  const totalApproved = approvedProposals.reduce((sum, p) => sum + p.total, 0);
  const totalPending = pendingProposals.reduce((sum, p) => sum + p.total, 0);

  const approvalRate = totalProposals > 0
    ? Math.round((approvedProposals.length / totalProposals) * 100)
    : 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const stats = [
    {
      label: "Faturado",
      value: formatCurrency(totalApproved),
      subtitle: `${approvedProposals.length} aprovadas`,
      icon: DollarSign,
      color: "text-verde-700",
      bgColor: "bg-verde-100"
    },
    {
      label: "Em Aberto",
      value: formatCurrency(totalPending),
      subtitle: `${pendingProposals.length} aguardando`,
      icon: Clock,
      color: "text-verde-600",
      bgColor: "bg-verde-50"
    },
    {
      label: "Taxa Aprovação",
      value: `${approvalRate}%`,
      subtitle: `${approvedProposals.length} de ${totalProposals}`,
      icon: TrendingUp,
      color: "text-verde-700",
      bgColor: "bg-verde-100"
    },
    {
      label: "Visualizadas",
      value: viewedProposals.length.toString(),
      subtitle: "aguardando decisão",
      icon: Eye,
      color: "text-verde-600",
      bgColor: "bg-verde-50"
    },
  ];

  const quickStats = [
    {
      label: "Clientes",
      value: clientsCount,
      icon: Users,
      link: "/clientes",
      color: "text-verde-700",
      bgColor: "bg-verde-100"
    },
    {
      label: "Eventos",
      value: eventsCount,
      icon: Calendar,
      link: "/agenda",
      color: "text-verde-700",
      bgColor: "bg-verde-100"
    },
  ];

  // Recent proposals (last 5)
  const recentProposals = [...proposals]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const statusConfig: Record<string, { label: string; class: string; icon: typeof CheckCircle }> = {
    draft: { label: "Rascunho", class: "pill-draft", icon: FileText },
    sent: { label: "Enviada", class: "pill-sent", icon: Send },
    viewed: { label: "Visualizada", class: "pill-viewed", icon: Eye },
    approved: { label: "Aprovada", class: "pill-accepted", icon: CheckCircle },
    expired: { label: "Expirada", class: "pill-expired", icon: Clock },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Ontem";
    if (diffDays < 7) return `${diffDays} dias atrás`;
    return date.toLocaleDateString("pt-BR");
  };

  if (isLoading || proposalsLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header with Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">
            Olá, {(user?.name?.split(" ")[0] || "Usuário").charAt(0).toUpperCase() + (user?.name?.split(" ")[0] || "Usuário").slice(1)}!
          </h1>
          <p className="text-sm text-muted-foreground">
            Acompanhe seus resultados
          </p>
        </div>

        {/* Period Filter */}
        <div className="flex bg-muted rounded-lg p-1">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                period === p.value
                  ? "bg-white text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-card rounded-xl p-4 border border-border hover:border-verde-200 transition-colors"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", stat.bgColor)}>
                <stat.icon className={cn("w-4 h-4", stat.color)} />
              </div>
              <span className="text-xs text-muted-foreground font-medium">
                {stat.label}
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-bold mb-0.5">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
        {quickStats.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-card rounded-xl p-4 border border-border hover:border-verde-200 transition-all flex items-center gap-3"
          >
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", stat.bgColor)}>
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <div className="flex-1">
              <p className="text-xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        ))}
      </div>

      {/* Quick Action */}
      <Button variant="hero" size="lg" className="w-full sm:w-auto mb-6" asChild>
        <Link to="/propostas/nova">
          <Plus className="w-5 h-5" />
          Novo Orçamento
        </Link>
      </Button>

      {/* Recent Proposals */}
      <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold">Últimos Orçamentos</h2>
          <Link
            to="/propostas"
            className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
          >
            Ver todos
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentProposals.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">Nenhum orçamento ainda</p>
            <Button asChild>
              <Link to="/propostas/nova">
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Orçamento
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentProposals.map((proposal) => (
              <Link
                key={proposal.id}
                to={`/propostas/${proposal.id}`}
                className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold flex-shrink-0 text-sm">
                  {proposal.client.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{proposal.client.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{proposal.title}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold">{formatCurrency(proposal.total)}</p>
                  <div className="flex items-center justify-end gap-2">
                    <span className={statusConfig[proposal.status].class}>
                      {statusConfig[proposal.status].label}
                    </span>
                    <span className="text-xs text-muted-foreground hidden sm:inline">
                      {formatDate(proposal.createdAt)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
