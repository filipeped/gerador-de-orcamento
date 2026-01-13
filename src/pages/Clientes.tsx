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
  Plus,
  Search,
  MoreVertical,
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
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
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  proposalsCount: number;
  totalValue: number;
  lastContact: string;
}

export default function Clientes() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Catálogo", icon: Sprout, href: "/catalogo" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Configurações", icon: Settings, href: "/configuracoes" },
  ];

  const [clients, setClients] = useState<Client[]>([
    { id: 1, name: "Carlos Silva", email: "carlos@email.com", phone: "(11) 99999-1234", address: "São Paulo, SP", proposalsCount: 5, totalValue: 12500, lastContact: "2024-01-13" },
    { id: 2, name: "Maria Santos", email: "maria@email.com", phone: "(11) 98888-5678", address: "São Paulo, SP", proposalsCount: 3, totalValue: 4200, lastContact: "2024-01-12" },
    { id: 3, name: "Pedro Almeida", email: "pedro@email.com", phone: "(21) 97777-9012", address: "Rio de Janeiro, RJ", proposalsCount: 2, totalValue: 3800, lastContact: "2024-01-10" },
    { id: 4, name: "Ana Costa", email: "ana@email.com", phone: "(31) 96666-3456", address: "Belo Horizonte, MG", proposalsCount: 4, totalValue: 8900, lastContact: "2024-01-08" },
    { id: 5, name: "João Oliveira", email: "joao@email.com", phone: "(41) 95555-7890", address: "Curitiba, PR", proposalsCount: 1, totalValue: 5000, lastContact: "2024-01-05" },
    { id: 6, name: "Fernanda Lima", email: "fernanda@email.com", phone: "(51) 94444-2345", address: "Porto Alegre, RS", proposalsCount: 6, totalValue: 15800, lastContact: "2024-01-11" },
  ]);

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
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

  const handleAddClient = () => {
    if (!newClient.name || !newClient.email || !newClient.phone) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    const client: Client = {
      id: Date.now(),
      name: newClient.name,
      email: newClient.email,
      phone: formatPhone(newClient.phone),
      address: newClient.address || "Não informado",
      proposalsCount: 0,
      totalValue: 0,
      lastContact: new Date().toISOString().split("T")[0],
    };
    setClients(prev => [client, ...prev]);
    toast.success("Cliente adicionado com sucesso!");
    setIsAddDialogOpen(false);
    setNewClient({ name: "", email: "", phone: "", address: "" });
  };

  const handleDeleteClient = (id: number) => {
    setClients(prev => prev.filter(c => c.id !== id));
    toast.success("Cliente excluído com sucesso!");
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
              <h1 className="text-lg font-semibold">Clientes</h1>
              <p className="text-sm text-muted-foreground">Gerencie seus clientes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg" aria-label="Notificações">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                JS
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 space-y-6">
          {/* Actions Bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="hero" size="lg">
                  <Plus size={20} />
                  Novo Cliente
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar Cliente</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Nome *</Label>
                    <Input
                      id="clientName"
                      placeholder="Nome completo"
                      value={newClient.name}
                      onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail">E-mail *</Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      placeholder="email@exemplo.com"
                      value={newClient.email}
                      onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientPhone">WhatsApp *</Label>
                    <Input
                      id="clientPhone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={newClient.phone}
                      onChange={(e) => setNewClient({ ...newClient, phone: formatPhone(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientAddress">Endereço</Label>
                    <Input
                      id="clientAddress"
                      placeholder="Cidade, Estado"
                      value={newClient.address}
                      onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                    />
                  </div>
                  <Button onClick={handleAddClient} className="w-full">
                    Adicionar Cliente
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar clientes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
          </div>

          {/* Clients Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="bg-card rounded-2xl border border-border shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold text-lg">
                      {client.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <h3 className="font-semibold">{client.name}</h3>
                      <p className="text-sm text-muted-foreground">{client.proposalsCount} propostas</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Mais opções">
                        <MoreVertical size={18} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Edit size={16} className="mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteClient(client.id)}
                        className="text-destructive"
                      >
                        <Trash2 size={16} className="mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail size={14} />
                    <span className="truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone size={14} />
                    <span>{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin size={14} />
                    <span>{client.address}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total faturado</span>
                    <span className="font-semibold text-primary">{formatCurrency(client.totalValue)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredClients.length === 0 && (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhum cliente encontrado</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "Tente ajustar a busca" : "Adicione seu primeiro cliente"}
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus size={18} className="mr-2" />
                Novo Cliente
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
