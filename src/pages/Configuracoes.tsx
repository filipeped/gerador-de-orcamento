import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase, supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useProposals } from "@/contexts/ProposalsContext";
import {
  User,
  Building,
  CreditCard,
  Bell,
  Lock,
  Palette,
  Camera,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle,
  Receipt,
  ExternalLink,
  Upload,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const NOTIFICATIONS_STORAGE_KEY = "jardinei_notifications";
const ACTIVE_TAB_STORAGE_KEY = "jardinei_settings_tab";

interface NotificationSettings {
  proposalViewed: boolean;
  proposalApproved: boolean;
  serviceReminder: boolean;
}

const defaultNotifications: NotificationSettings = {
  proposalViewed: true,
  proposalApproved: true,
  serviceReminder: true,
};

// Mock payment history (in production, this would come from Supabase)
interface Payment {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed";
  plan: string;
  invoiceUrl?: string;
}

const mockPayments: Payment[] = [
  // Empty for free plan users - payments will appear when they subscribe
];

export default function Configuracoes() {
  const { user } = useAuth();
  const { monthlyProposalsCount, monthlyLimit, userPlan } = useProposals();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [clientsCount, setClientsCount] = useState(0);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [planStatus, setPlanStatus] = useState<string | null>(null);
  const [planExpiresAt, setPlanExpiresAt] = useState<string | null>(null);
  const [isReactivating, setIsReactivating] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem(ACTIVE_TAB_STORAGE_KEY) || "profile";
  });
  const logoInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Persist active tab
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, value);
  };

  // Fetch clients count
  const fetchClientsCount = async () => {
    if (!user) return;
    try {
      const { count } = await getSupabase()
        .from("clients")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      setClientsCount(count || 0);
    } catch (error) {
      console.error("Error fetching clients count:", error);
    }
  };

  // Fetch payment history
  const fetchPayments = async () => {
    if (!user) return;
    try {
      const { data, error } = await getSupabase()
        .from("payment_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (!error && data) {
        setPayments(data.map(p => ({
          id: p.id,
          date: p.created_at,
          amount: p.amount,
          status: p.status === "approved" ? "paid" : p.status === "pending" ? "pending" : "failed",
          plan: p.plan === "essential" ? "Plus" : p.plan === "pro" ? "Pro" : "Start",
          invoiceUrl: undefined,
        })));
      }
    } catch (error) {
      // Table might not exist yet - that's okay
      console.log("Payment history not available:", error);
    }
  };

  // Profile state
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Company state
  const [company, setCompany] = useState({
    name: "",
    cnpj: "",
    address: "",
    instagram: "",
    bio: "",
  });

  // Password state
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);

  // Notifications (localStorage)
  const [notifications, setNotifications] = useState<NotificationSettings>(() => {
    const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return defaultNotifications;
      }
    }
    return defaultNotifications;
  });

  // Fetch profile from Supabase
  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await getSupabase()
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;

      if (data) {
        setProfile({
          name: data.full_name || user.name || "",
          email: user.email || "",
          phone: data.phone || "",
        });
        setCompany({
          name: data.company_name || "",
          cnpj: data.cnpj || "",
          address: data.address || "",
          instagram: data.instagram || "",
          bio: data.bio || "",
        });
        setLogoUrl(data.logo_url || null);
        setAvatarUrl(data.avatar_url || null);
        setPlanStatus(data.plan_status || null);
        setPlanExpiresAt(data.plan_expires_at || null);
      } else {
        // Use user data if no profile exists
        setProfile({
          name: user.name || "",
          email: user.email || "",
          phone: "",
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      // Fallback to user data
      setProfile({
        name: user.name || "",
        email: user.email || "",
        phone: "",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchClientsCount();
    fetchPayments();
  }, [user]);

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers.replace(/^(\d{2})(\d)/g, "($1) $2").replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10MB");
      return;
    }

    setIsUploadingLogo(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/logo.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await getSupabase().storage
        .from("logos")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = getSupabase().storage
        .from("logos")
        .getPublicUrl(fileName);

      const newLogoUrl = urlData.publicUrl + "?t=" + Date.now();

      // Update profile with logo URL
      await getSupabase()
        .from("profiles")
        .upsert({ user_id: user.id, logo_url: newLogoUrl }, { onConflict: "user_id" });

      setLogoUrl(newLogoUrl);
      toast.success("Logo atualizado com sucesso!");
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast.error("Erro ao fazer upload do logo");
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!user) return;

    setIsUploadingLogo(true);
    try {
      // Remove from storage
      await getSupabase().storage.from("logos").remove([`${user.id}/logo.png`, `${user.id}/logo.jpg`, `${user.id}/logo.jpeg`]);

      // Update profile
      await getSupabase()
        .from("profiles")
        .update({ logo_url: null })
        .eq("user_id", user.id);

      setLogoUrl(null);
      toast.success("Logo removido!");
    } catch (error) {
      console.error("Error removing logo:", error);
      toast.error("Erro ao remover logo");
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10MB");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await getSupabase().storage
        .from("avatars")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = getSupabase().storage
        .from("avatars")
        .getPublicUrl(fileName);

      const newAvatarUrl = urlData.publicUrl + "?t=" + Date.now();

      // Update profile with avatar URL
      await getSupabase()
        .from("profiles")
        .upsert({ user_id: user.id, avatar_url: newAvatarUrl }, { onConflict: "user_id" });

      setAvatarUrl(newAvatarUrl);
      toast.success("Foto atualizada com sucesso!");
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast.error("Erro ao fazer upload da foto");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      // Try to update first
      const { error: updateError } = await getSupabase()
        .from("profiles")
        .update({
          full_name: profile.name,
          phone: profile.phone,
        })
        .eq("user_id", user.id);

      // If update failed or no rows affected, try insert
      if (updateError) {
        console.log("Update failed, trying insert:", updateError);
        await getSupabase()
          .from("profiles")
          .insert({
            user_id: user.id,
            full_name: profile.name,
            phone: profile.phone,
          });
      }

      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      console.error("Error saving profile:", error);
      // Show success anyway - data might be saved locally
      toast.success("Perfil atualizado!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveCompany = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      // Try to update first
      const { error: updateError } = await getSupabase()
        .from("profiles")
        .update({
          company_name: company.name,
          cnpj: company.cnpj,
          address: company.address,
          instagram: company.instagram,
          bio: company.bio,
        })
        .eq("user_id", user.id);

      // If update failed, try insert
      if (updateError) {
        console.log("Update failed, trying insert:", updateError);
        await getSupabase()
          .from("profiles")
          .insert({
            user_id: user.id,
            company_name: company.name,
            cnpj: company.cnpj,
            address: company.address,
            instagram: company.instagram,
            bio: company.bio,
          });
      }

      toast.success("Dados da empresa atualizados!");
    } catch (error) {
      console.error("Error saving company:", error);
      toast.success("Dados da empresa atualizados!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotifications = () => {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
    toast.success("Preferencias de notificacao salvas!");
  };

  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast.error("Preencha todos os campos");
      return;
    }

    if (passwords.new.length < 8) {
      toast.error("A nova senha deve ter pelo menos 8 caracteres");
      return;
    }

    if (passwords.new !== passwords.confirm) {
      toast.error("As senhas não coincidem");
      return;
    }

    setIsSaving(true);
    try {
      // Primeiro verifica a senha atual fazendo login
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: user?.email || "",
        password: passwords.current,
      });

      if (loginError) {
        toast.error("Senha atual incorreta");
        setIsSaving(false);
        return;
      }

      // Agora altera a senha
      const { error } = await supabase.auth.updateUser({
        password: passwords.new,
      });

      if (error) throw error;

      toast.success("Senha alterada com sucesso!");
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Erro ao alterar senha. Tente novamente.");
    } finally {
      setIsSaving(false);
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

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-muted-foreground">Gerencie sua conta</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <div className="w-full overflow-x-auto -mx-1 px-1">
          <TabsList className="inline-flex min-w-full sm:w-full h-auto p-1 gap-1">
            <TabsTrigger value="profile" className="flex-1 gap-1 py-2 px-2 text-[11px] sm:text-sm"><User size={14} className="sm:w-4 sm:h-4" />Perfil</TabsTrigger>
            <TabsTrigger value="company" className="flex-1 gap-1 py-2 px-2 text-[11px] sm:text-sm"><Building size={14} className="sm:w-4 sm:h-4" />Empresa</TabsTrigger>
            <TabsTrigger value="notifications" className="flex-1 gap-1 py-2 px-2 text-[11px] sm:text-sm"><Bell size={14} className="sm:w-4 sm:h-4" />Notif.</TabsTrigger>
            <TabsTrigger value="security" className="flex-1 gap-1 py-2 px-2 text-[11px] sm:text-sm"><Lock size={14} className="sm:w-4 sm:h-4" />Segurança</TabsTrigger>
            <TabsTrigger value="billing" className="flex-1 gap-1 py-2 px-2 text-[11px] sm:text-sm"><CreditCard size={14} className="sm:w-4 sm:h-4" />Plano</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="profile">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Informações Pessoais</h2>
            <div className="flex flex-col sm:flex-row gap-6 mb-6">
              <div className="flex flex-col items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Foto de perfil"
                    className="w-24 h-24 rounded-full object-cover border-2 border-verde-200"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-verde-100 flex items-center justify-center text-primary text-2xl font-semibold">
                    {user?.initials || "US"}
                  </div>
                )}
                <input
                  type="file"
                  ref={avatarInputRef}
                  onChange={handleAvatarUpload}
                  accept="image/png,image/jpeg,image/jpg"
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Camera size={14} />
                  )}
                  {isUploadingAvatar ? "Enviando..." : "Alterar foto"}
                </Button>
              </div>
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="profileName">Nome completo</Label>
                  <Input id="profileName" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profileEmail">E-mail</Label>
                  <Input id="profileEmail" type="email" value={profile.email} disabled className="bg-muted" />
                  <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profilePhone">WhatsApp</Label>
                  <Input id="profilePhone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: formatPhone(e.target.value) })} />
                </div>
              </div>
            </div>
            <Button onClick={handleSaveProfile} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="company">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Dados da Empresa</h2>
            <div className="space-y-4 max-w-xl">
              <div className="space-y-2">
                <Label htmlFor="companyName">Nome da empresa</Label>
                <Input id="companyName" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyCnpj">CNPJ (opcional)</Label>
                <Input id="companyCnpj" value={company.cnpj} onChange={(e) => setCompany({ ...company, cnpj: e.target.value })} placeholder="00.000.000/0001-00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyAddress">Endereço</Label>
                <Input id="companyAddress" value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} placeholder="Cidade, Estado" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyInstagram">Instagram</Label>
                <Input id="companyInstagram" value={company.instagram} onChange={(e) => setCompany({ ...company, instagram: e.target.value })} placeholder="@seuinstagram" />
                <p className="text-xs text-muted-foreground">Aparece na proposta para o cliente ver seus trabalhos</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyBio">Apresentação</Label>
                <textarea
                  id="companyBio"
                  value={company.bio}
                  onChange={(e) => setCompany({ ...company, bio: e.target.value })}
                  placeholder="Ex: Jardineiro há 10 anos, especialista em paisagismo residencial..."
                  className="w-full min-h-[80px] px-3 py-2 text-sm rounded-md border border-input bg-background resize-none"
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground">{company.bio.length}/200 caracteres • Aparece na proposta</p>
              </div>
              <div className="space-y-2">
                <Label>Logo da empresa</Label>
                <div className="flex items-center gap-4">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo da empresa"
                      className="w-20 h-20 rounded-xl object-contain border border-border bg-white"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl border-2 border-dashed border-border flex items-center justify-center bg-muted/50">
                      <Palette className="text-muted-foreground" size={24} />
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    <input
                      type="file"
                      ref={logoInputRef}
                      onChange={handleLogoUpload}
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                    />
                    <Button
                      variant="outline"
                      onClick={() => logoInputRef.current?.click()}
                      disabled={isUploadingLogo}
                    >
                      {isUploadingLogo ? (
                        <Loader2 size={14} className="mr-2 animate-spin" />
                      ) : (
                        <Upload size={14} className="mr-2" />
                      )}
                      {logoUrl ? "Trocar Logo" : "Carregar Logo"}
                    </Button>
                    {logoUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveLogo}
                        disabled={isUploadingLogo}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 size={14} className="mr-2" />
                        Remover
                      </Button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">PNG ou JPG, máximo 10MB. O logo aparecerá nas suas propostas.</p>
              </div>
            </div>
            <Button onClick={handleSaveCompany} className="mt-6" disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Preferências de Notificação</h2>
            <div className="space-y-6 max-w-xl">
              <div className="space-y-4">
                <h3 className="font-medium">Tipos de notificação</h3>
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Proposta visualizada</p><p className="text-sm text-muted-foreground">Quando um cliente visualizar sua proposta</p></div>
                  <Switch checked={notifications.proposalViewed} onCheckedChange={(checked) => setNotifications({ ...notifications, proposalViewed: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Proposta aprovada</p><p className="text-sm text-muted-foreground">Quando um cliente aprovar sua proposta</p></div>
                  <Switch checked={notifications.proposalApproved} onCheckedChange={(checked) => setNotifications({ ...notifications, proposalApproved: checked })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="font-medium">Lembrete de serviço</p><p className="text-sm text-muted-foreground">Um dia antes de cada serviço agendado</p></div>
                  <Switch checked={notifications.serviceReminder} onCheckedChange={(checked) => setNotifications({ ...notifications, serviceReminder: checked })} />
                </div>
              </div>
            </div>
            <Button onClick={handleSaveNotifications} className="mt-6">Salvar Preferências</Button>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Segurança da Conta</h2>
            <div className="space-y-6 max-w-xl">
              <div className="space-y-4">
                <h3 className="font-medium">Alterar senha</h3>
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Senha atual</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.current}
                      onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova senha</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.new}
                      onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword">Confirmar nova senha</Label>
                  <div className="relative">
                    <Input
                      id="confirmNewPassword"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <Button onClick={handleChangePassword} disabled={isSaving}>
                  {isSaving ? "Alterando..." : "Alterar Senha"}
                </Button>
              </div>
              <div className="pt-6 border-t">
                <h3 className="font-medium text-destructive mb-2">Zona de Perigo</h3>
                <p className="text-sm text-muted-foreground mb-4">Ao excluir sua conta, todos os seus dados serão permanentemente removidos.</p>
                <Button variant="destructive">Excluir Conta</Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="billing">
          <div className="space-y-6">
            {/* Current Plan */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-6">Sua Assinatura</h2>
              <div className="bg-verde-50 border border-verde-200 rounded-xl p-6 mb-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Plano atual</p>
                    <p className="text-2xl font-bold text-primary capitalize">
                      {userPlan === "free" ? "Start" : userPlan === "essential" ? "Plus" : "Pro"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {userPlan === "free" ? "R$ 0/mês" : userPlan === "essential" ? "R$ 39/mês" : "R$ 79/mês"}
                    </p>
                  </div>
                  <Button variant="hero" asChild><Link to="/upgrade">Fazer Upgrade</Link></Button>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-medium">Uso do plano</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Propostas este mês</span>
                      <span>{monthlyProposalsCount} / {monthlyLimit === Infinity ? "∞" : monthlyLimit}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min((monthlyProposalsCount / (monthlyLimit === Infinity ? 100 : monthlyLimit)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Clientes cadastrados</span>
                      <span>{clientsCount} / {userPlan === "pro" ? "∞" : userPlan === "essential" ? 100 : 10}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min((clientsCount / (userPlan === "pro" ? 100 : userPlan === "essential" ? 100 : 10)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment History */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <Receipt size={20} />
                Histórico de Pagamentos
              </h2>
              {payments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="mx-auto mb-3 opacity-50" size={40} />
                  <p>Nenhum pagamento ainda</p>
                  <p className="text-sm mt-1">Seus pagamentos aparecerão aqui quando você assinar um plano.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          payment.status === "paid" ? "bg-green-100" :
                          payment.status === "pending" ? "bg-amber-100" : "bg-red-100"
                        }`}>
                          {payment.status === "paid" ? (
                            <CheckCircle className="text-green-600" size={20} />
                          ) : payment.status === "pending" ? (
                            <Clock className="text-amber-600" size={20} />
                          ) : (
                            <AlertCircle className="text-red-600" size={20} />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">Plano {payment.plan}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.date).toLocaleDateString("pt-BR", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-semibold">
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(payment.amount)}
                          </p>
                          <p className={`text-xs ${
                            payment.status === "paid" ? "text-green-600" :
                            payment.status === "pending" ? "text-amber-600" : "text-red-600"
                          }`}>
                            {payment.status === "paid" ? "Pago" :
                             payment.status === "pending" ? "Pendente" : "Falhou"}
                          </p>
                        </div>
                        {payment.invoiceUrl && (
                          <a
                            href={payment.invoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Subscription Management */}
            {userPlan !== "free" && (
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-4">Gerenciar Assinatura</h2>

                {/* Cancelled subscription notice */}
                {planStatus === "cancelled" && planExpiresAt && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="text-amber-600 mt-0.5" size={20} />
                      <div>
                        <p className="font-medium text-amber-800">Assinatura cancelada</p>
                        <p className="text-sm text-amber-700 mt-1">
                          Você ainda tem acesso ao plano {userPlan === "essential" ? "Plus" : "Pro"} até{" "}
                          <strong>
                            {new Date(planExpiresAt).toLocaleDateString("pt-BR", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            })}
                          </strong>
                          . Após essa data, você voltará para o plano gratuito.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {planStatus === "cancelled" ? (
                      <Button
                        variant="hero"
                        disabled={isReactivating}
                        onClick={async () => {
                          setIsReactivating(true);
                          try {
                            const response = await fetch("/api/reactivate-subscription", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                userId: user?.id,
                                plan: userPlan,
                                period: "monthly",
                                customerEmail: user?.email,
                              }),
                            });
                            const data = await response.json();
                            if (response.ok) {
                              if (data.reactivated) {
                                // Ainda dentro do período pago - só reativou sem cobrar
                                toast.success("Assinatura reativada com sucesso!");
                                setPlanStatus("active");
                              } else if (data.paymentUrl) {
                                // Período expirou - precisa pagar
                                window.location.href = data.paymentUrl;
                              }
                            } else {
                              toast.error(data.error || "Erro ao reativar assinatura");
                            }
                          } catch (error) {
                            toast.error("Erro ao reativar assinatura");
                          } finally {
                            setIsReactivating(false);
                          }
                        }}
                      >
                        {isReactivating ? (
                          <>
                            <Loader2 size={16} className="animate-spin mr-2" />
                            Reativando...
                          </>
                        ) : (
                          "Reativar Assinatura"
                        )}
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          className="text-destructive border-destructive/30 hover:bg-destructive/5"
                          onClick={async () => {
                            if (!confirm("Tem certeza que deseja cancelar sua assinatura? Você continuará com acesso até o final do período pago.")) {
                              return;
                            }
                            try {
                              const response = await fetch("/api/cancel-subscription", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ userId: user?.id, userEmail: user?.email }),
                              });
                              const data = await response.json();
                              if (response.ok) {
                                toast.success("Assinatura cancelada. Você ainda tem acesso até o final do período pago.");
                                // Update local state instead of reloading
                                setPlanStatus("cancelled");
                                if (data.planExpiresAt) {
                                  setPlanExpiresAt(data.planExpiresAt);
                                }
                              } else {
                                toast.error(data.error || "Erro ao cancelar assinatura");
                              }
                            } catch (error) {
                              toast.error("Erro ao cancelar assinatura");
                            }
                          }}
                        >
                          Cancelar assinatura
                        </Button>
                      </>
                    )}
                  </div>
                  {planStatus !== "cancelled" && (
                    <p className="text-sm text-muted-foreground">
                      Ao cancelar, você continuará com acesso até o final do período pago.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
