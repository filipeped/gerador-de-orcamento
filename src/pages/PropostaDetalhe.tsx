import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useProposals } from "@/contexts/ProposalsContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  ArrowLeft,
  Edit,
  Send,
  Copy,
  Trash2,
  MoreVertical,
  Calendar,
  Clock,
  CheckCircle,
  Eye,
  FileText,
  User,
  Mail,
  Phone,
  Link as LinkIcon,
  ExternalLink,
  AlertCircle,
  Download,
  FileCheck,
} from "lucide-react";
import { generateProposalPDF } from "@/lib/generatePDF";
import { generateContractPDF, saveContract, getContractByProposal } from "@/lib/generateContract";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function PropostaDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getProposal, markAsSent, duplicateProposal, deleteProposal } = useProposals();
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isGeneratingContract, setIsGeneratingContract] = useState(false);
  const [hasContract, setHasContract] = useState(false);

  const proposal = getProposal(id || "");

  // Verificar se ja existe contrato para esta proposta
  useEffect(() => {
    const checkContract = async () => {
      if (proposal?.id && proposal.status === "approved") {
        try {
          const contract = await getContractByProposal(proposal.id);
          setHasContract(!!contract);
        } catch {
          // Ignorar erro - tabela pode não existir ainda
        }
      }
    };
    checkContract();
  }, [proposal?.id, proposal?.status]);

  // Funcao para gerar contrato
  const handleGenerateContract = async () => {
    if (!proposal || !user) return;

    setIsGeneratingContract(true);
    try {
      // Tentar salvar contrato no banco (não bloqueia se falhar)
      if (!hasContract) {
        try {
          await saveContract(
            user.id,
            proposal.id,
            proposal.client.name,
            proposal.total
          );
          setHasContract(true);
        } catch {
          // Ignorar erro do banco - PDF ainda será gerado
        }
      }

      // Gerar PDF do contrato
      await generateContractPDF({
        proposal,
        companyName: proposal.company?.name || user.company || "Minha Empresa",
      });
      toast.success("Contrato gerado com sucesso!");
    } catch (error) {
      console.error("Error generating contract:", error);
      toast.error("Erro ao gerar contrato. Tente novamente.");
    } finally {
      setIsGeneratingContract(false);
    }
  };

  if (!proposal) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-16">
          <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
          <h1 className="text-xl font-bold mb-2">Proposta não encontrada</h1>
          <p className="text-muted-foreground mb-4">
            Esta proposta pode ter sido excluída ou o link está incorreto.
          </p>
          <Button asChild>
            <Link to="/propostas">Voltar para Propostas</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const shareLink = `${window.location.origin}/p/${proposal.id}`;

  const statusConfig = {
    draft: { label: "Rascunho", color: "pill-draft", icon: FileText },
    sent: { label: "Enviada", color: "pill-sent", icon: Send },
    viewed: { label: "Visualizada", color: "pill-viewed", icon: Eye },
    approved: { label: "Aprovada", color: "pill-accepted", icon: CheckCircle },
    expired: { label: "Expirada", color: "pill-expired", icon: AlertCircle },
  };

  const status = statusConfig[proposal.status];
  const isExpired = new Date(proposal.validUntil) < new Date() && proposal.status !== "approved";

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSend = () => {
    markAsSent(proposal.id);
    setShowShareDialog(true);
    toast.success("Proposta marcada como enviada!");
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast.success("Link copiado para a área de transferência!");
  };

  const handleDuplicate = () => {
    const duplicated = duplicateProposal(proposal.id);
    if (duplicated) {
      toast.success("Proposta duplicada com sucesso!");
      navigate(`/propostas/${duplicated.id}`);
    }
  };

  const handleDelete = () => {
    deleteProposal(proposal.id);
    toast.success("Proposta excluída com sucesso!");
    navigate("/propostas");
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      await generateProposalPDF(proposal);
      toast.success("PDF gerado com sucesso!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Erro ao gerar PDF. Tente novamente.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/propostas")}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">{proposal.title}</h1>
            <p className="text-sm text-muted-foreground">
              Proposta #{proposal.id.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={cn(status.color, "flex items-center gap-1.5")}>
            <status.icon size={14} />
            {status.label}
          </span>

          <div className="flex items-center gap-2 ml-2">
            {proposal.status === "draft" && (
              <Button variant="hero" size="sm" onClick={handleSend}>
                <Send size={16} className="mr-2" />
                Enviar
              </Button>
            )}

            {proposal.status !== "draft" && (
              <Button variant="outline" size="sm" onClick={() => setShowShareDialog(true)}>
                <LinkIcon size={16} className="mr-2" />
                Copiar Link
              </Button>
            )}

            {proposal.status === "approved" && (
              <Button
                variant="hero"
                size="sm"
                onClick={handleGenerateContract}
                disabled={isGeneratingContract}
              >
                {isGeneratingContract ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Gerando...
                  </>
                ) : (
                  <>
                    <FileCheck size={16} className="mr-2" />
                    {hasContract ? "Baixar Contrato" : "Gerar Contrato"}
                  </>
                )}
              </Button>
            )}

            <Button variant="outline" size="sm" asChild>
              <Link to={`/propostas/${proposal.id}/editar`}>
                <Edit size={16} className="mr-2" />
                Editar
              </Link>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
            >
              {isGeneratingPDF ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Gerando...
                </>
              ) : (
                <>
                  <Download size={16} className="mr-2" />
                  Baixar PDF
                </>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical size={20} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDownloadPDF} disabled={isGeneratingPDF}>
                  <Download size={16} className="mr-2" />
                  Baixar PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDuplicate}>
                  <Copy size={16} className="mr-2" />
                  Duplicar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive"
                >
                  <Trash2 size={16} className="mr-2" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Info Card */}
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <User size={18} className="text-primary" />
              Cliente
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Nome</p>
                <p className="font-medium">{proposal.client.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">E-mail</p>
                <p className="font-medium flex items-center gap-2">
                  <Mail size={14} className="text-muted-foreground" />
                  {proposal.client.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Telefone</p>
                <p className="font-medium flex items-center gap-2">
                  <Phone size={14} className="text-muted-foreground" />
                  {proposal.client.phone}
                </p>
              </div>
            </div>
          </div>

          {/* Items Card */}
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <FileText size={18} className="text-primary" />
              Itens e Serviços
            </h2>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 sm:px-0 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Item
                    </th>
                    <th className="text-center py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Qtd
                    </th>
                    <th className="text-right py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Unit.
                    </th>
                    <th className="text-right py-3 px-4 sm:px-0 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {proposal.items.map((item) => (
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="py-3 px-4 sm:px-0">
                        <p className="font-medium text-sm">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        )}
                      </td>
                      <td className="py-3 text-center text-sm">{item.quantity}</td>
                      <td className="py-3 text-right text-sm">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-3 px-4 sm:px-0 text-right font-medium text-sm">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50">
                    <td colSpan={3} className="py-4 px-4 sm:px-0 text-right font-semibold">
                      Total
                    </td>
                    <td className="py-4 px-4 sm:px-0 text-right text-xl font-bold text-primary">
                      {formatCurrency(proposal.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Notes */}
          {proposal.notes && (
            <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
              <h2 className="font-semibold mb-3">Observações</h2>
              <p className="text-muted-foreground text-sm">{proposal.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Dates Card */}
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
            <h2 className="font-semibold mb-4">Detalhes</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar size={18} className="text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Validade</p>
                  <p className={cn("font-medium", isExpired && "text-destructive")}>
                    {formatDate(proposal.validUntil)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Criada em</p>
                  <p className="font-medium">{formatDateTime(proposal.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
            <h2 className="font-semibold mb-4">Histórico</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-verde-100 flex items-center justify-center flex-shrink-0">
                  <FileText size={14} className="text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Proposta criada</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(proposal.createdAt)}</p>
                </div>
              </div>

              {proposal.sentAt && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <Send size={14} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Proposta enviada</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(proposal.sentAt)}</p>
                  </div>
                </div>
              )}

              {proposal.viewedAt && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Eye size={14} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Cliente visualizou</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(proposal.viewedAt)}</p>
                  </div>
                </div>
              )}

              {proposal.approvedAt && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle size={14} className="text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Proposta aprovada</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(proposal.approvedAt)}</p>
                    {proposal.signature && (
                      <p className="text-xs text-muted-foreground">Por: {proposal.signature}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
            <h2 className="font-semibold mb-4">Link de Compartilhamento</h2>
            <div className="flex gap-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded-lg text-xs truncate">
                {shareLink}
              </code>
              <Button variant="outline" size="icon" onClick={handleCopyLink}>
                <Copy size={16} />
              </Button>
            </div>
            <Button variant="outline" size="sm" className="w-full mt-3" asChild>
              <a href={shareLink} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} className="mr-2" />
                Abrir Preview
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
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
              <Button className="flex-1" onClick={handleCopyLink}>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir Proposta</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir esta proposta? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 size={16} className="mr-2" />
              Excluir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
