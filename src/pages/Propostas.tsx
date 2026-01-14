import { useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  FileText,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Send,
  Trash2,
  Edit,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function Propostas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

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
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Propostas</h1>
        <p className="text-muted-foreground">Gerencie suas propostas</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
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
    </DashboardLayout>
  );
}
