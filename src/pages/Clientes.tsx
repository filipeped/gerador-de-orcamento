import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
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
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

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
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <p className="text-muted-foreground">Gerencie seus clientes</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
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
    </DashboardLayout>
  );
}
