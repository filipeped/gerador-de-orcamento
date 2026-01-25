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
  const [newPlan, setNewPlan] = useState("free");
  const [extendDays, setExtendDays] = useState(30);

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
      const { error } = await getSupabase()
        .from("profiles")
        .update({
          plan: newPlan,
          plan_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", selectedUser.user_id);

      if (error) throw error;

      toast.success("Plano alterado com sucesso");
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
            <div className="py-4">
              <Select value={newPlan} onValueChange={setNewPlan}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Basic (Gratis)</SelectItem>
                  <SelectItem value="essential">Start (R$47/mes)</SelectItem>
                  <SelectItem value="pro">ProMax (R$97/mes)</SelectItem>
                </SelectContent>
              </Select>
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
            <div className="py-4">
              <Select value={extendDays.toString()} onValueChange={(v) => setExtendDays(Number(v))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 dias</SelectItem>
                  <SelectItem value="15">15 dias</SelectItem>
                  <SelectItem value="30">30 dias</SelectItem>
                  <SelectItem value="60">60 dias</SelectItem>
                  <SelectItem value="90">90 dias</SelectItem>
                </SelectContent>
              </Select>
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
      </div>
    </AdminLayout>
  );
}
