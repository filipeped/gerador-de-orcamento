import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useProposals } from "@/contexts/ProposalsContext";
import {
  FileText,
  Plus,
  Search,
  MoreVertical,
  Eye,
  Send,
  Trash2,
  Edit,
  Copy,
  Link as LinkIcon,
  ChevronRight,
  CheckCircle,
  Clock,
  Loader2,
} from "lucide-react";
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
import { cn } from "@/lib/utils";

export default function Propostas() {
  const navigate = useNavigate();
  const { proposals, markAsSent, duplicateProposal, deleteProposal, isLoading } = useProposals();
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
  ];

  const statusConfig: Record<string, { label: string; icon: typeof CheckCircle; color: string }> = {
    draft: { label: "Rascunho", icon: FileText, color: "text-neutral-400" },
    sent: { label: "Enviada", icon: Send, color: "text-blue-500" },
    viewed: { label: "Visualizada", icon: Eye, color: "text-amber-500" },
    approved: { label: "Aprovada", icon: CheckCircle, color: "text-emerald-500" },
    expired: { label: "Expirada", icon: Clock, color: "text-neutral-400" },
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
      toast.success("Proposta duplicada!");
    }
  };

  const handleDelete = (id: string) => {
    deleteProposal(id);
    toast.success("Proposta excluida!");
  };

  const handleSend = (id: string) => {
    markAsSent(id);
    const proposal = proposals.find(p => p.id === id);
    const link = `https://verproposta.online/p/${proposal?.shortId || id}`;
    setShareLink(link);
    setShareDialogOpen(true);
    toast.success("Proposta enviada!");
  };

  const handleCopyLink = (id: string) => {
    const proposal = proposals.find(p => p.id === id);
    const link = `https://verproposta.online/p/${proposal?.shortId || id}`;
    navigator.clipboard.writeText(link);
    toast.success("Link copiado!");
  };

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

  if (isLoading) {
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
          <p className="text-xs font-medium text-emerald-600 mb-0.5">Propostas</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Seus Orcamentos
          </h1>
        </header>

        {/* Actions */}
        <div className="flex flex-row gap-2 mb-6">
          <div className="relative flex-1 max-w-[230px] sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
            <Input
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 rounded-xl border-neutral-200 bg-neutral-50 text-sm h-10"
            />
          </div>

          <Link
            to="/propostas/nova"
            className="flex items-center justify-center gap-2 h-10 w-10 sm:w-auto sm:px-4 bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white rounded-full transition-colors text-sm font-medium shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nova Proposta</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-0.5 mb-6">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setSelectedFilter(filter.value)}
              className={cn(
                "px-2 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap",
                selectedFilter === filter.value
                  ? "bg-emerald-500 text-white"
                  : "text-neutral-500 hover:bg-neutral-100 active:bg-neutral-200"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          <div className="bg-white rounded-xl p-3 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Total</p>
            <p className="text-lg font-semibold text-neutral-900">{proposals.length}</p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Aprovadas</p>
            <p className="text-lg font-semibold text-emerald-600">
              {proposals.filter(p => p.status === 'approved').length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Enviadas</p>
            <p className="text-lg font-semibold text-blue-600">
              {proposals.filter(p => p.status === 'sent').length}
            </p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-neutral-200/80">
            <p className="text-[11px] text-neutral-500 mb-0.5">Rascunhos</p>
            <p className="text-lg font-semibold text-neutral-600">
              {proposals.filter(p => p.status === 'draft').length}
            </p>
          </div>
        </div>

        {/* Proposals List */}
        {filteredProposals.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200/80 py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-neutral-900 mb-0.5">
              {searchTerm ? "Nenhuma proposta encontrada" : "Nenhuma proposta"}
            </p>
            <p className="text-xs text-neutral-500 mb-4">
              {searchTerm ? "Tente ajustar a busca" : "Crie sua primeira proposta"}
            </p>
            {!searchTerm && (
              <Link
                to="/propostas/nova"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nova Proposta
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
            <div className="divide-y divide-neutral-100">
              {filteredProposals.map((proposal) => {
                const StatusIcon = statusConfig[proposal.status].icon;
                const statusColor = statusConfig[proposal.status].color;
                const initials = proposal.client.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div
                    key={proposal.id}
                    className="flex items-center gap-3 p-3 hover:bg-neutral-50 transition-colors"
                  >
                    <div
                      onClick={() => handleView(proposal.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {initials}
                      </div>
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
                    </div>

                    <span className="text-[11px] text-neutral-400 flex-shrink-0 hidden sm:block">
                      {formatDate(proposal.createdAt)}
                    </span>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-2 rounded-full hover:bg-neutral-100 transition-colors">
                          <MoreVertical className="w-4 h-4 text-neutral-400" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem onClick={() => handleView(proposal.id)} className="rounded-lg">
                          <Eye className="w-4 h-4 mr-2" />
                          Visualizar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(proposal.id)} className="rounded-lg">
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        {proposal.status === "draft" ? (
                          <DropdownMenuItem onClick={() => handleSend(proposal.id)} className="rounded-lg">
                            <Send className="w-4 h-4 mr-2" />
                            Enviar
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => handleCopyLink(proposal.id)} className="rounded-lg">
                            <LinkIcon className="w-4 h-4 mr-2" />
                            Copiar Link
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleDuplicate(proposal.id)} className="rounded-lg">
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(proposal.id)}
                          className="text-red-500 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <button onClick={() => handleView(proposal.id)}>
                      <ChevronRight className="w-4 h-4 text-neutral-300" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Share Dialog */}
        <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Compartilhar Proposta</DialogTitle>
              <DialogDescription className="text-sm text-neutral-500">
                Envie este link para o cliente visualizar a proposta.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <code className="block w-full bg-neutral-100 px-4 py-3 rounded-xl text-xs break-all text-neutral-700">
                {shareLink}
              </code>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(shareLink);
                    toast.success("Link copiado!");
                  }}
                  className="flex-1 py-3 bg-blue-500 active:bg-blue-600 text-white rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copiar Link
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Ola! Segue sua proposta: ${shareLink}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-5 bg-emerald-500 active:bg-emerald-600 text-white rounded-full text-sm font-medium transition-colors"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <div className="h-6" />
      </div>
    </DashboardLayout>
  );
}
