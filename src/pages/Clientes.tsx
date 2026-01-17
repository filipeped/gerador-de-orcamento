import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  Users,
  Plus,
  Search,
  MoreVertical,
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  Loader2,
  History,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export default function Clientes() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const fetchClients = async () => {
    if (!user) return;

    try {
      const { data, error } = await getSupabase()
        .from("clients")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Erro ao carregar clientes");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [user]);

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const handleAddClient = async () => {
    if (!user) return;
    if (!newClient.name || !newClient.phone) {
      toast.error("Preencha nome e telefone");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await getSupabase().from("clients").insert({
        user_id: user.id,
        name: newClient.name,
        email: newClient.email,
        phone: formatPhone(newClient.phone),
        address: newClient.address || "",
      });

      if (error) throw error;

      toast.success("Cliente adicionado!");
      setIsAddDialogOpen(false);
      setNewClient({ name: "", email: "", phone: "", address: "" });
      fetchClients();
    } catch (error) {
      console.error("Error adding client:", error);
      toast.error("Erro ao adicionar cliente");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setIsEditDialogOpen(true);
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

      toast.success("Cliente atualizado!");
      setIsEditDialogOpen(false);
      setEditingClient(null);
      fetchClients();
    } catch (error) {
      console.error("Error updating client:", error);
      toast.error("Erro ao atualizar cliente");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      const { error } = await getSupabase().from("clients").delete().eq("id", id);
      if (error) throw error;

      setClients((prev) => prev.filter((c) => c.id !== id));
      toast.success("Cliente excluido!");
    } catch (error) {
      console.error("Error deleting client:", error);
      toast.error("Erro ao excluir cliente");
    }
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
          <p className="text-xs font-medium text-blue-500 mb-0.5">Clientes</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Seus Clientes
          </h1>
        </header>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <button className="flex items-center justify-center gap-2 py-3 px-5 bg-blue-500 active:bg-blue-600 text-white rounded-full transition-colors text-sm font-medium">
                <Plus className="w-4 h-4" />
                Novo Cliente
              </button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold">Adicionar Cliente</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="clientName" className="text-xs font-medium text-neutral-500">Nome *</Label>
                  <Input
                    id="clientName"
                    placeholder="Nome completo"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="clientEmail" className="text-xs font-medium text-neutral-500">E-mail</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    placeholder="email@exemplo.com"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="clientPhone" className="text-xs font-medium text-neutral-500">WhatsApp *</Label>
                  <Input
                    id="clientPhone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: formatPhone(e.target.value) })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="clientAddress" className="text-xs font-medium text-neutral-500">Endereco</Label>
                  <Input
                    id="clientAddress"
                    placeholder="Cidade, Estado"
                    value={newClient.address}
                    onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <button
                  onClick={handleAddClient}
                  disabled={isSaving}
                  className="w-full py-3 bg-blue-500 active:bg-blue-600 disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-colors"
                >
                  {isSaving ? "Salvando..." : "Adicionar Cliente"}
                </button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
            <Input
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 rounded-xl border-neutral-200 bg-neutral-50 text-sm"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-neutral-900">{clients.length}</p>
              <p className="text-xs text-neutral-500">clientes cadastrados</p>
            </div>
          </div>
        </div>

        {/* Clients List */}
        {filteredClients.length === 0 ? (
          <div className="bg-white rounded-xl border border-neutral-200/80 py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
              <Users className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-neutral-900 mb-0.5">
              {searchTerm ? "Nenhum cliente encontrado" : "Nenhum cliente"}
            </p>
            <p className="text-xs text-neutral-500 mb-4">
              {searchTerm ? "Tente ajustar a busca" : "Adicione seu primeiro cliente"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setIsAddDialogOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-full text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo Cliente
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
            <div className="divide-y divide-neutral-100">
              {filteredClients.map((client) => {
                const initials = client.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div key={client.id} className="flex items-center gap-3 p-3 hover:bg-neutral-50 transition-colors">
                    <Link
                      to={`/clientes/${client.id}`}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">{client.name}</p>
                        <div className="flex items-center gap-3 text-xs text-neutral-500">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {client.phone}
                          </span>
                          {client.email && (
                            <span className="hidden sm:flex items-center gap-1 truncate">
                              <Mail className="w-3 h-3" />
                              {client.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-2 rounded-full hover:bg-neutral-100 transition-colors">
                          <MoreVertical className="w-4 h-4 text-neutral-400" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem asChild className="rounded-lg">
                          <Link to={`/clientes/${client.id}`} className="flex items-center gap-2">
                            <History className="w-4 h-4" />
                            Ver Historico
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditClient(client)} className="rounded-lg">
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClient(client.id)}
                          className="text-red-500 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Link to={`/clientes/${client.id}`}>
                      <ChevronRight className="w-4 h-4 text-neutral-300" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Editar Cliente</DialogTitle>
            </DialogHeader>
            {editingClient && (
              <div className="space-y-4 mt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="editClientName" className="text-xs font-medium text-neutral-500">Nome *</Label>
                  <Input
                    id="editClientName"
                    placeholder="Nome completo"
                    value={editingClient.name}
                    onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="editClientEmail" className="text-xs font-medium text-neutral-500">E-mail</Label>
                  <Input
                    id="editClientEmail"
                    type="email"
                    placeholder="email@exemplo.com"
                    value={editingClient.email}
                    onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="editClientPhone" className="text-xs font-medium text-neutral-500">WhatsApp *</Label>
                  <Input
                    id="editClientPhone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    value={editingClient.phone}
                    onChange={(e) => setEditingClient({ ...editingClient, phone: formatPhone(e.target.value) })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="editClientAddress" className="text-xs font-medium text-neutral-500">Endereco</Label>
                  <Input
                    id="editClientAddress"
                    placeholder="Cidade, Estado"
                    value={editingClient.address}
                    onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="w-full py-3 bg-blue-500 active:bg-blue-600 disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-colors"
                >
                  {isSaving ? "Salvando..." : "Salvar Alteracoes"}
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="h-6" />
      </div>
    </DashboardLayout>
  );
}
