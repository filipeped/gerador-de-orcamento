import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useProposals } from "@/contexts/ProposalsContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase } from "@/lib/supabase";
import {
  FileText,
  Plus,
  ChevronRight,
  Eye,
  CheckCircle,
  Send,
  Clock,
  Users,
  Calendar,
  Loader2,
  ArrowRight,
  TrendingUp,
  Crown,
  Sparkles,
} from "lucide-react";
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

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

      try {
        const { count: clients } = await getSupabase()
          .from("clients")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id);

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

  const totalProposals = filteredProposals.length;
  const approvedProposals = filteredProposals.filter((p) => p.status === "approved");
  const pendingProposals = filteredProposals.filter((p) => ["sent", "viewed"].includes(p.status));
  const viewedProposals = filteredProposals.filter((p) => p.status === "viewed");

  const totalApproved = approvedProposals.reduce((sum, p) => sum + p.total, 0);
  const totalPending = pendingProposals.reduce((sum, p) => sum + p.total, 0);

  const approvalRate = totalProposals > 0
    ? Math.round((approvedProposals.length / totalProposals) * 100)
    : 0;

  const formatCurrency = (value: number, short = false) => {
    if (short && value >= 1000) {
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0,
      }).format(value);
    }
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const statusConfig: Record<string, { label: string; icon: typeof CheckCircle; color: string }> = {
    draft: { label: "Rascunho", icon: FileText, color: "text-neutral-400" },
    sent: { label: "Enviada", icon: Send, color: "text-blue-500" },
    viewed: { label: "Visualizada", icon: Eye, color: "text-amber-500" },
    approved: { label: "Aprovada", icon: CheckCircle, color: "text-emerald-500" },
    expired: { label: "Expirada", icon: Clock, color: "text-neutral-400" },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "Ontem";
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  };

  const recentProposals = [...proposals]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const firstName = (user?.name?.split(" ")[0] || "Usuário").charAt(0).toUpperCase() +
    (user?.name?.split(" ")[0] || "Usuário").slice(1).toLowerCase();

  if (isLoading || proposalsLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="pb-6">
          <p className="text-xs font-medium text-emerald-600 mb-0.5">Dashboard</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Olá, {firstName}
          </h1>
        </header>

        {/* Period Selector */}
        <div className="flex items-center gap-1 mb-6 overflow-x-auto no-scrollbar">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap flex-shrink-0",
                period === p.value
                  ? "bg-emerald-500 text-white"
                  : "text-neutral-500 hover:bg-neutral-100 active:bg-neutral-200"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Hero Card - Revenue */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 sm:p-6 text-white mb-4">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-white/80">Faturamento</span>
            </div>
            <p className="text-3xl sm:text-4xl font-semibold tracking-tight leading-none mb-1">
              {formatCurrency(totalApproved)}
            </p>
            <p className="text-xs text-white/70">
              {approvedProposals.length} {approvedProposals.length === 1 ? 'aprovada' : 'aprovadas'}
            </p>
          </div>
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute -right-4 -bottom-12 w-28 h-28 rounded-full bg-white/5" />
        </div>

        {/* Stats Grid - 2 cols mobile, 4 cols desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4">
          <div className="bg-white rounded-xl p-3 sm:p-4 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Em aberto</p>
            <p className="text-base sm:text-lg font-semibold text-neutral-900">{formatCurrency(totalPending, true)}</p>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Conversão</p>
            <p className="text-base sm:text-lg font-semibold text-neutral-900">{approvalRate}%</p>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Visualizadas</p>
            <p className="text-base sm:text-lg font-semibold text-neutral-900">{viewedProposals.length}</p>
          </div>
          <div className="bg-white rounded-xl p-3 sm:p-4 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Total</p>
            <p className="text-base sm:text-lg font-semibold text-neutral-900">{totalProposals}</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4">
          <Link
            to="/clientes"
            className="group flex items-center justify-between p-3 sm:p-4 rounded-xl bg-neutral-50 active:bg-neutral-100 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-900">{clientsCount}</p>
                <p className="text-[11px] text-neutral-500">Clientes</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-300" />
          </Link>

          <Link
            to="/agenda"
            className="group flex items-center justify-between p-3 sm:p-4 rounded-xl bg-neutral-50 active:bg-neutral-100 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Calendar className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-semibold text-neutral-900">{eventsCount}</p>
                <p className="text-[11px] text-neutral-500">Eventos</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-neutral-300" />
          </Link>
        </div>

        {/* Plan Card */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-200 flex items-center justify-center">
                <Crown className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-neutral-900">Plano {user?.plan || "Grátis"}</p>
                <p className="text-xs text-neutral-500">
                  {user?.plan === "Gratis" || !user?.plan
                    ? "Faça upgrade para mais recursos"
                    : "Seu plano está ativo"}
                </p>
              </div>
            </div>
            <Link
              to="/upgrade"
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 active:bg-amber-600 text-white text-xs font-medium rounded-full transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {user?.plan === "Gratis" || !user?.plan ? "Upgrade" : "Ver planos"}
            </Link>
          </div>
        </div>

        {/* CTA */}
        <Link
          to="/propostas/nova"
          className="flex items-center justify-center gap-2 w-full py-3.5 px-6 bg-blue-500 active:bg-blue-600 text-white rounded-full transition-colors mb-6"
        >
          <Plus className="w-5 h-5" />
          <span className="text-sm font-medium">Novo Orçamento</span>
        </Link>

        {/* Recent Proposals */}
        <section className="pb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-neutral-900">Recentes</h2>
            <Link
              to="/propostas"
              className="text-xs text-blue-500 active:text-blue-600 transition-colors flex items-center gap-0.5 font-medium"
            >
              Ver todos
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
            {recentProposals.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-5 h-5 text-neutral-400" />
                </div>
                <p className="text-sm font-medium text-neutral-900 mb-0.5">Nenhum orçamento</p>
                <p className="text-xs text-neutral-500">Crie seu primeiro orçamento</p>
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {recentProposals.map((proposal) => {
                  const StatusIcon = statusConfig[proposal.status].icon;
                  const statusColor = statusConfig[proposal.status].color;
                  const initials = proposal.client.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <Link
                      key={proposal.id}
                      to={`/propostas/${proposal.id}`}
                      className="flex items-center gap-3 p-3 active:bg-neutral-50 transition-colors"
                    >
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {initials}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium text-neutral-900 truncate">
                            {proposal.client.name}
                          </p>
                          <StatusIcon className={cn("w-3.5 h-3.5 flex-shrink-0", statusColor)} />
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-neutral-500 truncate">{proposal.title}</p>
                          <span className="text-xs font-medium text-neutral-900 flex-shrink-0">
                            {formatCurrency(proposal.total, true)}
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-neutral-300 flex-shrink-0" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
