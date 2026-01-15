import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useProposals } from "@/contexts/ProposalsContext";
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
  Link as LinkIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Propostas() {
  const navigate = useNavigate();
  const { proposals, markAsSent, duplicateProposal, deleteProposal } = useProposals();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");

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
      proposal.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === "all" || proposal.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleView = (id: string) => {
    navigate(`/propostas/${id}`);
  };

  const handleEdit = (id: string) => {
    navigate(`/propostas/${id}/editar`);
  };

  const handleDuplicate = (id: string) => {
    const duplicated = duplicateProposal(id);
    if (duplicated) {
      toast.success("Proposta duplicada com sucesso!");
    }
  };

  const handleDelete = (id: string) => {
    deleteProposal(id);
    toast.success("Proposta excluída com sucesso!");
  };

  const handleSend = (id: string) => {
    markAsSent(id);
    const link = `${window.location.origin}/p/${id}`;
    setShareLink(link);
    setShareDialogOpen(true);
    toast.success("Proposta marcada como enviada!");
  };

  const handleCopyLink = (id: string) => {
    const link = `${window.location.origin}/p/${id}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copiado!");
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">Propostas</h1>
        <p className="text-sm text-muted-foreground">Gerencie suas propostas</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between mb-4 sm:mb-6">
        <Button variant="hero" size="lg" className="w-full sm:w-auto" asChild>
          <Link to="/propostas/nova">
            <Plus size={20} />
            Nova Proposta
          </Link>
        </Button>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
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
              <Button variant="outline" className="gap-2 w-full sm:w-auto">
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
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground">Cliente</th>
                <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground hidden md:table-cell">Título</th>
                <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground">Valor</th>
                <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground hidden sm:table-cell">Data</th>
                <th className="text-right px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProposals.map((proposal) => (
                <tr
                  key={proposal.id}
                  className="hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => handleView(proposal.id)}
                >
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold flex-shrink-0 text-xs sm:text-sm">
                        {proposal.client.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-xs sm:text-sm truncate">{proposal.client.name}</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{proposal.client.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden md:table-cell">
                    <p className="text-xs sm:text-sm max-w-xs truncate">{proposal.title}</p>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <p className="font-semibold text-xs sm:text-sm">{formatCurrency(proposal.total)}</p>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className={statusColors[proposal.status]}>
                      {statusLabels[proposal.status]}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {formatDate(proposal.createdAt)}
                    </p>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Mais opções">
                          <MoreVertical size={18} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleView(proposal.id)}>
                          <Eye size={16} className="mr-2" />
                          Visualizar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(proposal.id)}>
                          <Edit size={16} className="mr-2" />
                          Editar
                        </DropdownMenuItem>
                        {proposal.status === "draft" ? (
                          <DropdownMenuItem onClick={() => handleSend(proposal.id)}>
                            <Send size={16} className="mr-2" />
                            Enviar
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => handleCopyLink(proposal.id)}>
                            <LinkIcon size={16} className="mr-2" />
                            Copiar Link
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleDuplicate(proposal.id)}>
                          <Copy size={16} className="mr-2" />
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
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

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compartilhar Proposta</DialogTitle>
            <DialogDescription>
              Envie este link para o cliente visualizar e aceitar a proposta.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded-lg text-sm break-all">
                {shareLink}
              </code>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  navigator.clipboard.writeText(shareLink);
                  toast.success("Link copiado!");
                }}
              >
                <Copy size={16} className="mr-2" />
                Copiar Link
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Olá! Segue sua proposta: ${shareLink}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
