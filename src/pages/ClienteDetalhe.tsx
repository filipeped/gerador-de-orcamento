import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useProposals } from "@/contexts/ProposalsContext";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  Loader2,
  FileText,
  Plus,
  Clock,
  CheckCircle,
  Eye,
  Send,
  AlertTriangle,
  TrendingUp,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export default function ClienteDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { proposals } = useProposals();
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Buscar cliente
  useEffect(() => {
    const fetchClient = async () => {
      if (!id || !user) return;

      try {
        const { data, error } = await getSupabase()
          .from("clients")
          .select("*")
          .eq("id", id)
          .eq("user_id", user.id)
          .single();

        if (error) throw error;
        setClient(data);
        setEditingClient(data);
      } catch (error) {
        console.error("Error fetching client:", error);
        toast.error("Cliente nao encontrado");
        navigate("/clientes");
      } finally {
        setIsLoading(false);
      }
    };

    fetchClient();
  }, [id, user, navigate]);

  // Filtrar propostas do cliente
  const clientProposals = proposals.filter(
    (p) => p.client.name.toLowerCase() === client?.name.toLowerCase() ||
           p.client.phone === client?.phone
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Calcular estatisticas
  const stats = {
    totalProposals: clientProposals.length,
    approvedProposals: clientProposals.filter((p) => p.status === "approved").length,
    totalValue: clientProposals.reduce((sum, p) => sum + p.total, 0),
    approvedValue: clientProposals
      .filter((p) => p.status === "approved")
      .reduce((sum, p) => sum + p.total, 0),
  };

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

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "draft":
        return { icon: Clock, label: "Rascunho", color: "text-muted-foreground bg-muted" };
      case "sent":
        return { icon: Send, label: "Enviada", color: "text-blue-600 bg-blue-100" };
      case "viewed":
        return { icon: Eye, label: "Visualizada", color: "text-amber-600 bg-amber-100" };
      case "approved":
        return { icon: CheckCircle, label: "Aprovada", color: "text-green-600 bg-green-100" };
      case "expired":
        return { icon: AlertTriangle, label: "Expirada", color: "text-red-600 bg-red-100" };
      default:
        return { icon: Clock, label: status, color: "text-muted-foreground bg-muted" };
    }
  };

  const handleSaveEdit = async () => {
    if (!editingClient) return;
    if (!editingClient.name || !editingClient.phone) {
      toast.error("Preencha nome e telefone");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await getSupabase()
        .from("clients")
        .update({
          name: editingClient.name,
          email: editingClient.email,
          phone: formatPhone(editingClient.phone),
          address: editingClient.address,
        })
        .eq("id", editingClient.id);

      if (error) throw error;

      setClient(editingClient);
      toast.success("Cliente atualizado!");
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error("Error updating client:", error);
      toast.error("Erro ao atualizar cliente");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!client) return;

    if (!confirm("Tem certeza que deseja excluir este cliente?")) return;

    try {
      const { error } = await getSupabase()
        .from("clients")
        .delete()
        .eq("id", client.id);

      if (error) throw error;

      toast.success("Cliente excluido!");
      navigate("/clientes");
    } catch (error) {
      console.error("Error deleting client:", error);
      toast.error("Erro ao excluir cliente");
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!client) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Cliente nao encontrado</p>
          <Button asChild className="mt-4">
            <Link to="/clientes">Voltar para Clientes</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <Link
          to="/clientes"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft size={16} className="mr-1" />
          Voltar para Clientes
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-verde-100 flex items-center justify-center text-primary font-bold text-xl">
              {client.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{client.name}</h1>
              <p className="text-muted-foreground text-sm">
                Cliente desde {formatDate(client.created_at)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
              <Edit size={16} className="mr-2" />
              Editar
            </Button>
            <Button variant="destructive" onClick={handleDeleteClient}>
              <Trash2 size={16} className="mr-2" />
              Excluir
            </Button>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-muted-foreground">Total de Propostas</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalProposals}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-muted-foreground">Aprovadas</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.approvedProposals}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-sm text-muted-foreground">Valor Total</span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(stats.totalValue)}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Faturado</span>
          </div>
          <p className="text-xl font-bold text-primary">{formatCurrency(stats.approvedValue)}</p>
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-card rounded-xl border border-border p-6 mb-8">
        <h2 className="font-semibold mb-4">Informacoes de Contato</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {client.phone && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Phone size={18} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">WhatsApp</p>
                <a
                  href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  {client.phone}
                </a>
              </div>
            </div>
          )}

          {client.email && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Mail size={18} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">E-mail</p>
                <a
                  href={`mailto:${client.email}`}
                  className="font-medium text-primary hover:underline"
                >
                  {client.email}
                </a>
              </div>
            </div>
          )}

          {client.address && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <MapPin size={18} className="text-muted-foreground" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Endereco</p>
                <p className="font-medium">{client.address}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Proposals History */}
      <div className="bg-card rounded-xl border border-border">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-semibold">Historico de Propostas</h2>
          <Button variant="hero" size="sm" asChild>
            <Link to="/propostas/nova">
              <Plus size={16} className="mr-1" />
              Nova Proposta
            </Link>
          </Button>
        </div>

        {clientProposals.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhuma proposta</h3>
            <p className="text-muted-foreground mb-4">
              Crie a primeira proposta para este cliente
            </p>
            <Button asChild>
              <Link to="/propostas/nova">
                <Plus size={18} className="mr-2" />
                Nova Proposta
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {clientProposals.map((proposal) => {
              const statusConfig = getStatusConfig(proposal.status);
              const StatusIcon = statusConfig.icon;

              return (
                <Link
                  key={proposal.id}
                  to={`/propostas/${proposal.id}`}
                  className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center",
                      statusConfig.color
                    )}>
                      <StatusIcon size={18} />
                    </div>
                    <div>
                      <p className="font-medium">{proposal.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar size={14} />
                        <span>{formatDate(proposal.createdAt)}</span>
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-xs font-medium",
                          statusConfig.color
                        )}>
                          {statusConfig.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{formatCurrency(proposal.total)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
          </DialogHeader>
          {editingClient && (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="editClientName">Nome *</Label>
                <Input
                  id="editClientName"
                  placeholder="Nome completo"
                  value={editingClient.name}
                  onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editClientEmail">E-mail</Label>
                <Input
                  id="editClientEmail"
                  type="email"
                  placeholder="email@exemplo.com"
                  value={editingClient.email}
                  onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editClientPhone">WhatsApp *</Label>
                <Input
                  id="editClientPhone"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={editingClient.phone}
                  onChange={(e) => setEditingClient({ ...editingClient, phone: formatPhone(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editClientAddress">Endereco</Label>
                <Input
                  id="editClientAddress"
                  placeholder="Cidade, Estado"
                  value={editingClient.address}
                  onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })}
                />
              </div>
              <Button onClick={handleSaveEdit} className="w-full" disabled={isSaving}>
                {isSaving ? "Salvando..." : "Salvar Alteracoes"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
