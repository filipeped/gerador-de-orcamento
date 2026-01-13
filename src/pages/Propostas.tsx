import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
  Search,
  Filter,
  MoreVertical,
  Eye,
  Send,
  Trash2,
  Edit,
  Menu,
  X,
  Bell,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function Propostas() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Catálogo", icon: Sprout, href: "/catalogo" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Configurações", icon: Settings, href: "/configuracoes" },
  ];

  const [proposals, setProposals] = useState([
    { id: 1, client: "Carlos Silva", email: "carlos@email.com", service: "Implantação de Jardim Completo", value: 2450, status: "approved" as const, date: "2024-01-13", validUntil: "2024-01-20" },
    { id: 2, client: "Maria Santos", email: "maria@email.com", service: "Manutenção Mensal", value: 350, status: "viewed" as const, date: "2024-01-12", validUntil: "2024-01-19" },
    { id: 3, client: "Pedro Almeida", email: "pedro@email.com", service: "Poda de Árvores", value: 890, status: "sent" as const, date: "2024-01-12", validUntil: "2024-01-19" },
    { id: 4, client: "Ana Costa", email: "ana@email.com", service: "Sistema de Irrigação Automatizado", value: 3200, status: "draft" as const, date: "2024-01-10", validUntil: "2024-01-17" },
    { id: 5, client: "João Oliveira", email: "joao@email.com", service: "Projeto Paisagístico Premium", value: 5000, status: "expired" as const, date: "2024-01-05", validUntil: "2024-01-12" },
    { id: 6, client: "Fernanda Lima", email: "fernanda@email.com", service: "Plantio de Palmeiras", value: 1800, status: "approved" as const, date: "2024-01-08", validUntil: "2024-01-15" },
    { id: 7, client: "Roberto Souza", email: "roberto@email.com", service: "Gramado Completo", value: 4500, status: "sent" as const, date: "2024-01-11", validUntil: "2024-01-18" },
  ]);

  const filters = [
    { value: "all", label: "Todas" },
    { value: "draft", label: "Rascunhos" },
    { value: "sent", label: "Enviadas" },
    { value: "viewed", label: "Visualizadas" },
    { value: "approved", label: "Aprovadas" },
    { value: "expired", label: "Expiradas" },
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

  const filteredProposals = proposals.filter((proposal) => {
    const matchesSearch =
      proposal.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === "all" || proposal.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleDuplicate = (id: number) => {
    setProposals(prev => {
      const proposal = prev.find(p => p.id === id);
      if (proposal) {
        const newProposal = { ...proposal, id: Date.now(), status: "draft" as const };
        return [...prev, newProposal];
      }
      return prev;
    });
    toast.success("Proposta duplicada com sucesso!");
  };

  const handleDelete = (id: number) => {
    setProposals(prev => prev.filter(p => p.id !== id));
    toast.success("Proposta excluída com sucesso!");
  };

  const handleSend = (id: number) => {
    setProposals(prev => prev.map(p => p.id === id ? { ...p, status: "sent" as const } : p));
    toast.success("Proposta enviada com sucesso!");
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-muted flex w-full">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
        <div className="flex items-center h-16 px-6 border-b border-border">
          <Logo size="md" />
        </div>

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

        <div className="p-4 border-t border-border">
          <button className="flex items-center gap-3 w-full px-4 py-2 rounded-xl hover:bg-muted transition-colors">
            <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
              JS
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">João Silva</p>
              <p className="text-xs text-muted-foreground">Plano Essencial</p>
            </div>
            <LogOut size={18} className="text-muted-foreground" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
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
              <h1 className="text-lg font-semibold">Propostas</h1>
              <p className="text-sm text-muted-foreground">Gerencie suas propostas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg" aria-label="Notificações">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                JS
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 space-y-6">
          {/* Actions Bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <Button variant="hero" size="lg" asChild>
              <Link to="/propostas/nova">
                <Plus size={20} />
                Nova Proposta
              </Link>
            </Button>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar propostas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter size={18} />
                    {filters.find((f) => f.value === selectedFilter)?.label}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {filters.map((filter) => (
                    <DropdownMenuItem
                      key={filter.value}
                      onClick={() => setSelectedFilter(filter.value)}
                    >
                      {filter.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Proposals Table */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Cliente</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground hidden md:table-cell">Serviço</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Valor</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground hidden sm:table-cell">Data</th>
                    <th className="text-right px-6 py-4 text-sm font-medium text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProposals.map((proposal) => (
                    <tr key={proposal.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold flex-shrink-0">
                            {proposal.client.split(" ").map((n) => n[0]).join("")}
                          </div>
                          <div>
                            <p className="font-medium">{proposal.client}</p>
                            <p className="text-sm text-muted-foreground">{proposal.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <p className="text-sm max-w-xs truncate">{proposal.service}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold">{formatCurrency(proposal.value)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={statusColors[proposal.status]}>
                          {statusLabels[proposal.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <p className="text-sm text-muted-foreground">
                          {new Date(proposal.date).toLocaleDateString("pt-BR")}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Mais opções">
                              <MoreVertical size={18} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye size={16} className="mr-2" />
                              Visualizar
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit size={16} className="mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSend(proposal.id)}>
                              <Send size={16} className="mr-2" />
                              Enviar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicate(proposal.id)}>
                              <Copy size={16} className="mr-2" />
                              Duplicar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(proposal.id)}
                              className="text-destructive"
                            >
                              <Trash2 size={16} className="mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredProposals.length === 0 && (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Nenhuma proposta encontrada</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm
                    ? "Tente ajustar os filtros de busca"
                    : "Crie sua primeira proposta"}
                </p>
                <Button asChild>
                  <Link to="/propostas/nova">
                    <Plus size={18} className="mr-2" />
                    Nova Proposta
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
