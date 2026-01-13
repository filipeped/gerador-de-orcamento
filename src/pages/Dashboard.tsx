import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  FileText,
  Users,
  Sprout,
  Calendar,
  Settings,
  Rocket,
  LogOut,
  Plus,
  TrendingUp,
  Clock,
  DollarSign,
  Menu,
  X,
  Bell,
  ChevronRight,
  Eye,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Catálogo", icon: Sprout, href: "/catalogo" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Configurações", icon: Settings, href: "/configuracoes" },
  ];

  const stats = [
    { label: "Propostas este mês", value: "12", change: "+3 vs mês anterior", icon: FileText, color: "text-primary" },
    { label: "Taxa de fechamento", value: "67%", change: "+5% vs mês anterior", icon: TrendingUp, color: "text-success" },
    { label: "Valor em aberto", value: "R$ 8.450", change: "4 propostas", icon: DollarSign, color: "text-accent" },
    { label: "Próximo serviço", value: "Amanhã, 9h", change: "Sr. Carlos Silva", icon: Clock, color: "text-blue-500" },
  ];

  const recentProposals = [
    { client: "Carlos Silva", service: "Implantação de Jardim", value: "R$ 2.450", status: "approved", date: "Hoje" },
    { client: "Maria Santos", service: "Manutenção Mensal", value: "R$ 350", status: "viewed", date: "Ontem" },
    { client: "Pedro Almeida", service: "Poda de Árvores", value: "R$ 890", status: "sent", date: "12/01" },
    { client: "Ana Costa", service: "Sistema de Irrigação", value: "R$ 3.200", status: "draft", date: "10/01" },
    { client: "João Oliveira", service: "Projeto Paisagístico", value: "R$ 5.000", status: "expired", date: "05/01" },
  ];

  const upcomingServices = [
    { client: "Carlos Silva", date: "Amanhã, 9h", service: "Implantação" },
    { client: "Maria Santos", date: "15/01, 14h", service: "Manutenção" },
    { client: "Roberto Lima", date: "18/01, 8h", service: "Poda" },
  ];

  const statusColors: Record<string, string> = {
    draft: "pill-draft",
    sent: "pill-sent",
    viewed: "pill-viewed",
    approved: "pill-accepted",
    expired: "pill-expired",
  };

  const statusLabels: Record<string, string> = {
    draft: "Rascunho",
    sent: "Enviada",
    viewed: "Visualizada",
    approved: "Aprovada",
    expired: "Expirada",
  };

  return (
    <div className="min-h-screen bg-muted flex w-full">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
        {/* Logo */}
        <div className="flex items-center h-16 px-6 border-b border-border">
          <Logo size="md" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                location.pathname === item.href
                  ? "bg-verde-100 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Upgrade CTA */}
        <div className="p-4 border-t border-border">
          <div className="bg-gradient-to-br from-primary to-secondary rounded-xl p-4 text-primary-foreground">
            <div className="flex items-center gap-2 mb-2">
              <Rocket size={18} />
              <span className="font-semibold text-sm">Fazer Upgrade</span>
            </div>
            <p className="text-xs text-verde-200 mb-3">
              Desbloqueie propostas ilimitadas e mais recursos.
            </p>
            <Button variant="heroWhite" size="sm" className="w-full" asChild>
              <Link to="/upgrade">Ver Planos</Link>
            </Button>
          </div>
        </div>

        {/* User */}
        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 rounded-xl hover:bg-muted transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
              {user?.initials || "US"}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">{user?.name || "Usuário"}</p>
              <p className="text-xs text-muted-foreground">{user?.plan || "Plano Grátis"}</p>
            </div>
            <LogOut size={18} className="text-muted-foreground" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-50 bg-foreground/50 transition-opacity",
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsSidebarOpen(false)}
      />
      <aside
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-card transform transition-transform",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Mobile sidebar content - same as desktop */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-border">
          <Logo size="md" />
          <button onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu">
            <X size={24} />
          </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setIsSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                location.pathname === item.href
                  ? "bg-verde-100 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 md:px-8 bg-card/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-muted rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">Olá, {user?.name?.split(" ")[0] || "Usuário"}! 👋</h1>
              <p className="text-sm text-muted-foreground">Veja como está seu negócio</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg" aria-label="Notificações">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                {user?.initials || "US"}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-card rounded-2xl p-5 border border-border shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.color, "bg-current/10")}>
                    <stat.icon size={20} className={stat.color} />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xs text-success mt-2">{stat.change}</p>
              </div>
            ))}
          </div>

          {/* Action Button */}
          <Button variant="hero" size="xl" className="w-full md:w-auto" asChild>
            <Link to="/propostas/nova">
              <Plus size={20} />
              Nova Proposta
            </Link>
          </Button>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent Proposals */}
            <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-semibold">Últimas Propostas</h2>
                <Link
                  to="/propostas"
                  className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
                >
                  Ver todas
                  <ChevronRight size={16} />
                </Link>
              </div>
              <div className="divide-y divide-border">
                {recentProposals.map((proposal, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold flex-shrink-0">
                      {proposal.client.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{proposal.client}</p>
                      <p className="text-sm text-muted-foreground truncate">{proposal.service}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold">{proposal.value}</p>
                      <span className={statusColors[proposal.status]}>
                        {statusLabels[proposal.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Cards */}
            <div className="space-y-6">
              {/* Upcoming Services */}
              <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-border">
                  <h2 className="font-semibold">Próximos Serviços</h2>
                  <Link
                    to="/agenda"
                    className="text-sm text-primary font-medium flex items-center gap-1 hover:underline"
                  >
                    Ver agenda
                    <ChevronRight size={16} />
                  </Link>
                </div>
                <div className="divide-y divide-border">
                  {upcomingServices.map((service, index) => (
                    <div key={index} className="flex items-center gap-3 p-4">
                      <div className="w-10 h-10 rounded-xl bg-verde-100 flex items-center justify-center text-primary">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{service.client}</p>
                        <p className="text-xs text-muted-foreground">
                          {service.date} • {service.service}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tip Card */}
              <div className="bg-gradient-to-br from-verde-50 to-verde-100 rounded-2xl border border-verde-200 p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="text-accent" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Dica do Dia</h3>
                    <p className="text-sm text-muted-foreground">
                      Propostas com fotos das plantas convertem <strong>40% mais</strong>! 
                      Use o catálogo para adicionar imagens profissionais.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
