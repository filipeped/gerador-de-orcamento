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
  User,
  Building,
  CreditCard,
  Bell,
  Lock,
  Palette,
  Menu,
  X,
  Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Configuracoes() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: "João Silva",
    email: "joao@email.com",
    phone: "(11) 99999-1234",
  });
  const [company, setCompany] = useState({
    name: "Verde & Vida Paisagismo",
    cnpj: "12.345.678/0001-90",
    address: "Rua das Flores, 123 - São Paulo, SP",
    logo: "",
  });
  const [notifications, setNotifications] = useState({
    email: true,
    whatsapp: true,
    proposalViewed: true,
    proposalApproved: true,
    serviceReminder: true,
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Catálogo", icon: Sprout, href: "/catalogo" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Configurações", icon: Settings, href: "/configuracoes" },
  ];

  const handleSaveProfile = () => {
    toast.success("Perfil atualizado com sucesso!");
  };

  const handleSaveCompany = () => {
    toast.success("Dados da empresa atualizados!");
  };

  const handleSaveNotifications = () => {
    toast.success("Preferências de notificação salvas!");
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
              <h1 className="text-lg font-semibold">Configurações</h1>
              <p className="text-sm text-muted-foreground">Gerencie sua conta</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
              JS
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 gap-2 h-auto p-1">
              <TabsTrigger value="profile" className="gap-2 py-2">
                <User size={16} />
                <span className="hidden sm:inline">Perfil</span>
              </TabsTrigger>
              <TabsTrigger value="company" className="gap-2 py-2">
                <Building size={16} />
                <span className="hidden sm:inline">Empresa</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2 py-2">
                <Bell size={16} />
                <span className="hidden sm:inline">Notificações</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2 py-2">
                <Lock size={16} />
                <span className="hidden sm:inline">Segurança</span>
              </TabsTrigger>
              <TabsTrigger value="billing" className="gap-2 py-2">
                <CreditCard size={16} />
                <span className="hidden sm:inline">Assinatura</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-6">Informações Pessoais</h2>

                <div className="flex flex-col sm:flex-row gap-6 mb-6">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-24 h-24 rounded-full bg-verde-100 flex items-center justify-center text-primary text-2xl font-semibold">
                      JS
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Camera size={14} />
                      Alterar foto
                    </Button>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="profileName">Nome completo</Label>
                      <Input
                        id="profileName"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profileEmail">E-mail</Label>
                      <Input
                        id="profileEmail"
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profilePhone">WhatsApp</Label>
                      <Input
                        id="profilePhone"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: formatPhone(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveProfile}>Salvar Alterações</Button>
              </div>
            </TabsContent>

            {/* Company Tab */}
            <TabsContent value="company">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-6">Dados da Empresa</h2>

                <div className="space-y-4 max-w-xl">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nome da empresa</Label>
                    <Input
                      id="companyName"
                      value={company.name}
                      onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyCnpj">CNPJ</Label>
                    <Input
                      id="companyCnpj"
                      value={company.cnpj}
                      onChange={(e) => setCompany({ ...company, cnpj: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyAddress">Endereço</Label>
                    <Input
                      id="companyAddress"
                      value={company.address}
                      onChange={(e) => setCompany({ ...company, address: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Logo da empresa</Label>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-xl border-2 border-dashed border-border flex items-center justify-center bg-muted/50">
                        <Palette className="text-muted-foreground" size={24} />
                      </div>
                      <Button variant="outline">Carregar Logo</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">PNG ou JPG, máximo 2MB</p>
                  </div>
                </div>

                <Button onClick={handleSaveCompany} className="mt-6">Salvar Alterações</Button>
              </div>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-6">Preferências de Notificação</h2>

                <div className="space-y-6 max-w-xl">
                  <div className="space-y-4">
                    <h3 className="font-medium">Canais de comunicação</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">E-mail</p>
                        <p className="text-sm text-muted-foreground">Receber notificações por e-mail</p>
                      </div>
                      <Switch
                        checked={notifications.email}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, email: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">WhatsApp</p>
                        <p className="text-sm text-muted-foreground">Receber notificações por WhatsApp</p>
                      </div>
                      <Switch
                        checked={notifications.whatsapp}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, whatsapp: checked })}
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="font-medium">Tipos de notificação</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Proposta visualizada</p>
                        <p className="text-sm text-muted-foreground">Quando um cliente visualizar sua proposta</p>
                      </div>
                      <Switch
                        checked={notifications.proposalViewed}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, proposalViewed: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Proposta aprovada</p>
                        <p className="text-sm text-muted-foreground">Quando um cliente aprovar sua proposta</p>
                      </div>
                      <Switch
                        checked={notifications.proposalApproved}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, proposalApproved: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Lembrete de serviço</p>
                        <p className="text-sm text-muted-foreground">Um dia antes de cada serviço agendado</p>
                      </div>
                      <Switch
                        checked={notifications.serviceReminder}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, serviceReminder: checked })}
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSaveNotifications} className="mt-6">Salvar Preferências</Button>
              </div>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-6">Segurança da Conta</h2>

                <div className="space-y-6 max-w-xl">
                  <div className="space-y-4">
                    <h3 className="font-medium">Alterar senha</h3>
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Senha atual</Label>
                      <Input id="currentPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Nova senha</Label>
                      <Input id="newPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmNewPassword">Confirmar nova senha</Label>
                      <Input id="confirmNewPassword" type="password" />
                    </div>
                    <Button>Alterar Senha</Button>
                  </div>

                  <div className="pt-6 border-t">
                    <h3 className="font-medium text-destructive mb-2">Zona de Perigo</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Ao excluir sua conta, todos os seus dados serão permanentemente removidos.
                    </p>
                    <Button variant="destructive">Excluir Conta</Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Billing Tab */}
            <TabsContent value="billing">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
                <h2 className="text-lg font-semibold mb-6">Sua Assinatura</h2>

                <div className="bg-verde-50 border border-verde-200 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Plano atual</p>
                      <p className="text-2xl font-bold text-primary">Essencial</p>
                      <p className="text-sm text-muted-foreground">R$ 49/mês</p>
                    </div>
                    <Button variant="hero" asChild>
                      <Link to="/upgrade">Fazer Upgrade</Link>
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium">Uso do plano</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Propostas este mês</span>
                        <span>12 / 30</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: "40%" }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Clientes cadastrados</span>
                        <span>45 / 100</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: "45%" }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-medium mb-4">Método de pagamento</h3>
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl">
                    <CreditCard className="text-muted-foreground" />
                    <div>
                      <p className="font-medium">•••• •••• •••• 4242</p>
                      <p className="text-sm text-muted-foreground">Expira em 12/2025</p>
                    </div>
                    <Button variant="ghost" size="sm" className="ml-auto">
                      Alterar
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
