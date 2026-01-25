import { useEffect, useState } from "react";
import { Search, Filter, Download } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { UsersTable, UserProfile } from "@/components/admin/UsersTable";
import { UserDetailsModal } from "@/components/admin/UserDetailsModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function AdminAssinantes() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");

  // Modals
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showChangePlanModal, setShowChangePlanModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newPlan, setNewPlan] = useState("free");
  const [newPeriod, setNewPeriod] = useState("monthly");
  const [extendDays, setExtendDays] = useState(30);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, search, statusFilter, planFilter]);

  const loadUsers = async () => {
    try {
      // Tentar usar a função RPC que retorna emails reais
      const { data: rpcData, error: rpcError } = await getSupabase()
        .rpc("get_admin_users");

      if (!rpcError && rpcData) {
        setUsers(rpcData as UserProfile[]);
      } else {
        // Fallback: usar query normal se a função RPC não existir ainda
        const { data, error } = await getSupabase()
          .from("profiles")
          .select(`
            id,
            user_id,
            full_name,
            plan,
            plan_status,
            created_at,
            plan_expires_at,
            asaas_customer_id,
            asaas_subscription_id,
            company_name,
            phone
          `)
          .order("created_at", { ascending: false });

        if (error) throw error;

        // Adicionar email placeholder até a migration ser aplicada
        const usersWithEmail = data?.map((u) => ({
          ...u,
          email: `${u.full_name?.split(" ")[0]?.toLowerCase() || "user"}@email.com`,
        })) || [];

        setUsers(usersWithEmail as UserProfile[]);
      }
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Erro ao carregar usuarios");
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Filtro de busca
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.full_name?.toLowerCase().includes(searchLower) ||
          u.email?.toLowerCase().includes(searchLower) ||
          u.company_name?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro de status
    if (statusFilter !== "all") {
      filtered = filtered.filter((u) => u.plan_status === statusFilter);
    }

    // Filtro de plano
    if (planFilter !== "all") {
      filtered = filtered.filter((u) => u.plan === planFilter);
    }

    setFilteredUsers(filtered);
  };

  const handleChangePlan = async () => {
    if (!selectedUser) return;

    try {
      // Calcular data de expiração baseado no período
      const now = new Date();
      const expiresAt = new Date(now);
      if (newPeriod === "annual") {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      } else {
        expiresAt.setDate(expiresAt.getDate() + 30);
      }

      const { error } = await getSupabase()
        .from("profiles")
        .update({
          plan: newPlan,
          plan_status: "active",
          plan_period: newPeriod,
          plan_started_at: now.toISOString(),
          plan_expires_at: expiresAt.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq("user_id", selectedUser.user_id);

      if (error) throw error;

      toast.success(`Plano alterado para ${newPlan === "pro" ? "ProMax" : newPlan === "essential" ? "Start" : "Basic"} (${newPeriod === "annual" ? "anual" : "mensal"})`);
      setShowChangePlanModal(false);
      loadUsers();
    } catch (error) {
      console.error("Error changing plan:", error);
      toast.error("Erro ao alterar plano");
    }
  };

  const handleExtendPlan = async () => {
    if (!selectedUser) return;

    try {
      const currentExpiry = selectedUser.plan_expires_at
        ? new Date(selectedUser.plan_expires_at)
        : new Date();
      const newExpiry = new Date(currentExpiry);
      newExpiry.setDate(newExpiry.getDate() + extendDays);

      const { error } = await getSupabase()
        .from("profiles")
        .update({
          plan_expires_at: newExpiry.toISOString(),
          plan_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", selectedUser.user_id);

      if (error) throw error;

      toast.success(`Prazo estendido em ${extendDays} dias`);
      setShowExtendModal(false);
      loadUsers();
    } catch (error) {
      console.error("Error extending plan:", error);
      toast.error("Erro ao estender prazo");
    }
  };

  const handleCancelSubscription = async () => {
    if (!selectedUser) return;

    try {
      const { error } = await getSupabase()
        .from("profiles")
        .update({
          plan_status: "cancelled",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", selectedUser.user_id);

      if (error) throw error;

      toast.success("Assinatura cancelada");
      setShowCancelModal(false);
      loadUsers();
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      toast.error("Erro ao cancelar assinatura");
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    setDeleteLoading(true);
    try {
      // Usar função RPC que bypassa RLS
      const { error } = await getSupabase()
        .rpc("admin_delete_user", { target_user_id: selectedUser.user_id });

      if (error) throw error;

      toast.success("Usuário excluído com sucesso");
      setShowDeleteModal(false);
      loadUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Erro ao excluir usuário. Execute o SQL da função admin_delete_user no Supabase.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ["Nome", "Email", "Plano", "Status", "Cadastro"];
    const rows = filteredUsers.map((u) => [
      u.full_name || "",
      u.email || "",
      u.plan,
      u.plan_status,
      u.created_at,
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "assinantes.csv";
    a.click();
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Assinantes</h1>
            <p className="text-neutral-500">
              {filteredUsers.length} de {users.length} usuarios
            </p>
          </div>
          <Button onClick={exportCSV} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              placeholder="Buscar por nome, email ou empresa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
              <SelectItem value="expired">Expirado</SelectItem>
              <SelectItem value="overdue">Inadimplente</SelectItem>
            </SelectContent>
          </Select>
          <Select value={planFilter} onValueChange={setPlanFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Plano" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="free">Basic</SelectItem>
              <SelectItem value="essential">Start</SelectItem>
              <SelectItem value="pro">ProMax</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <UsersTable
          users={filteredUsers}
          onViewDetails={(user) => {
            setSelectedUser(user);
            setShowDetailsModal(true);
          }}
          onChangePlan={(user) => {
            setSelectedUser(user);
            setNewPlan(user.plan);
            setShowChangePlanModal(true);
          }}
          onCancelSubscription={(user) => {
            setSelectedUser(user);
            setShowCancelModal(true);
          }}
          onExtendPlan={(user) => {
            setSelectedUser(user);
            setExtendDays(30);
            setShowExtendModal(true);
          }}
          onViewPayments={(user) => {
            setSelectedUser(user);
            setShowDetailsModal(true);
          }}
          onDeleteUser={(user) => {
            setSelectedUser(user);
            setShowDeleteModal(true);
          }}
        />

        {/* Details Modal */}
        <UserDetailsModal
          user={selectedUser}
          open={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
        />

        {/* Change Plan Modal */}
        <Dialog open={showChangePlanModal} onOpenChange={setShowChangePlanModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alterar Plano</DialogTitle>
              <DialogDescription>
                Alterar plano de {selectedUser?.full_name || "usuario"}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              {/* Período primeiro */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Período</label>
                <Select value={newPeriod} onValueChange={setNewPeriod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Mensal</SelectItem>
                    <SelectItem value="annual">Anual (15% desconto)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Plano com preço baseado no período */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Plano</label>
                <Select value={newPlan} onValueChange={setNewPlan}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Basic - Grátis</SelectItem>
                    <SelectItem value="essential">
                      Start - {newPeriod === "annual" ? "R$684/ano" : "R$67/mês"}
                    </SelectItem>
                    <SelectItem value="pro">
                      ProMax - {newPeriod === "annual" ? "R$888/ano" : "R$87/mês"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Resumo */}
              <div className="bg-neutral-50 rounded-lg p-3 text-sm">
                <p className="font-medium">Resumo:</p>
                <p className="text-neutral-600">
                  {newPlan === "free" ? "Basic (Grátis)" :
                   newPlan === "essential" ? `Start ${newPeriod === "annual" ? "Anual - R$684" : "Mensal - R$67"}` :
                   `ProMax ${newPeriod === "annual" ? "Anual - R$888" : "Mensal - R$87"}`}
                </p>
                <p className="text-neutral-500 text-xs mt-1">
                  Válido por {newPlan === "free" ? "sempre" : newPeriod === "annual" ? "365 dias" : "30 dias"}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowChangePlanModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleChangePlan}>Confirmar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Extend Plan Modal */}
        <Dialog open={showExtendModal} onOpenChange={setShowExtendModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Estender Prazo</DialogTitle>
              <DialogDescription>
                Estender prazo do plano de {selectedUser?.full_name || "usuario"}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-3">
              <Select value={extendDays.toString()} onValueChange={(v) => setExtendDays(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 dias (1 semana)</SelectItem>
                  <SelectItem value="15">15 dias (2 semanas)</SelectItem>
                  <SelectItem value="30">30 dias (1 mês)</SelectItem>
                  <SelectItem value="60">60 dias (2 meses)</SelectItem>
                  <SelectItem value="90">90 dias (3 meses)</SelectItem>
                  <SelectItem value="365">365 dias (1 ano)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-neutral-500">
                * O prazo será adicionado à data de expiração atual.
                {selectedUser?.plan_expires_at && (
                  <span className="block mt-1">
                    Expira em: {new Date(selectedUser.plan_expires_at).toLocaleDateString("pt-BR")}
                  </span>
                )}
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowExtendModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleExtendPlan}>Confirmar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Cancel Subscription Modal */}
        <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancelar Assinatura</DialogTitle>
              <DialogDescription>
                Tem certeza que deseja cancelar a assinatura de{" "}
                <strong>{selectedUser?.full_name || "usuario"}</strong>?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCancelModal(false)}>
                Voltar
              </Button>
              <Button variant="destructive" onClick={handleCancelSubscription}>
                Cancelar Assinatura
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete User Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                  <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </span>
                Excluir Usuário
              </DialogTitle>
            </DialogHeader>

            <div className="py-4 space-y-4">
              <p className="text-sm text-neutral-600">
                Tem certeza que deseja excluir permanentemente{" "}
                <span className="font-semibold text-neutral-900">{selectedUser?.full_name || "este usuário"}</span>?
              </p>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm font-medium text-red-800 mb-2">
                  Isso vai deletar permanentemente:
                </p>
                <ul className="text-sm text-red-700 space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Todas as propostas criadas
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Itens personalizados do catálogo
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Notificações e histórico
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Perfil e configurações
                  </li>
                </ul>
              </div>

              <p className="text-sm font-semibold text-red-600 text-center">
                ⚠️ Esta ação não pode ser desfeita!
              </p>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 sm:flex-none"
              >
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="flex-1 sm:flex-none"
              >
                {deleteLoading ? "Excluindo..." : "Sim, excluir"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
