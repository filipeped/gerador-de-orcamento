import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Search,
  User,
  FileText,
  DollarSign,
  Calendar,
  Send,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProposalItem {
  id: number;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export default function NovaProposta() {
  const navigate = useNavigate();
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [proposal, setProposal] = useState({
    client: null as Client | null,
    title: "",
    description: "",
    validUntil: "",
    items: [] as ProposalItem[],
    notes: "",
  });

  const clients: Client[] = [
    { id: 1, name: "Carlos Silva", email: "carlos@email.com", phone: "(11) 99999-1234" },
    { id: 2, name: "Maria Santos", email: "maria@email.com", phone: "(11) 98888-5678" },
    { id: 3, name: "Pedro Almeida", email: "pedro@email.com", phone: "(21) 97777-9012" },
    { id: 4, name: "Ana Costa", email: "ana@email.com", phone: "(31) 96666-3456" },
    { id: 5, name: "João Oliveira", email: "joao@email.com", phone: "(41) 95555-7890" },
  ];

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      client.email.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const addItem = () => {
    const newItem: ProposalItem = {
      id: Date.now(),
      name: "",
      description: "",
      quantity: 1,
      unitPrice: 0,
    };
    setProposal({ ...proposal, items: [...proposal.items, newItem] });
  };

  const updateItem = (id: number, field: keyof ProposalItem, value: string | number) => {
    setProposal({
      ...proposal,
      items: proposal.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeItem = (id: number) => {
    setProposal({
      ...proposal,
      items: proposal.items.filter((item) => item.id !== id),
    });
  };

  const calculateTotal = () => {
    return proposal.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleSaveDraft = () => {
    if (!proposal.title) {
      toast.error("Adicione um título para a proposta");
      return;
    }
    toast.success("Rascunho salvo com sucesso!");
    navigate("/propostas");
  };

  const handleSend = () => {
    if (!proposal.client) {
      toast.error("Selecione um cliente");
      return;
    }
    if (!proposal.title) {
      toast.error("Adicione um título para a proposta");
      return;
    }
    if (proposal.items.length === 0) {
      toast.error("Adicione pelo menos um item à proposta");
      return;
    }
    toast.success("Proposta enviada com sucesso!");
    navigate("/propostas");
  };

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/propostas"
              className="p-2 hover:bg-muted rounded-lg"
              aria-label="Voltar"
            >
              <ArrowLeft size={20} />
            </Link>
            <Logo size="sm" />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleSaveDraft}>
              <Save size={18} className="mr-2" />
              Salvar Rascunho
            </Button>
            <Button variant="hero" onClick={handleSend}>
              <Send size={18} className="mr-2" />
              Enviar Proposta
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Client Selection */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-verde-100 flex items-center justify-center">
              <User className="text-primary" size={20} />
            </div>
            <h2 className="text-lg font-semibold">Cliente</h2>
          </div>

          {proposal.client ? (
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                  {proposal.client.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <p className="font-medium">{proposal.client.name}</p>
                  <p className="text-sm text-muted-foreground">{proposal.client.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProposal({ ...proposal, client: null })}
              >
                <X size={18} />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setIsClientDialogOpen(true)}
            >
              <Plus size={18} className="mr-2" />
              Selecionar Cliente
            </Button>
          )}
        </div>

        {/* Proposal Details */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-verde-100 flex items-center justify-center">
              <FileText className="text-primary" size={20} />
            </div>
            <h2 className="text-lg font-semibold">Detalhes da Proposta</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Implantação de Jardim"
                value={proposal.title}
                onChange={(e) => setProposal({ ...proposal, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="validUntil">Válida até</Label>
              <Input
                id="validUntil"
                type="date"
                value={proposal.validUntil}
                onChange={(e) => setProposal({ ...proposal, validUntil: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Descreva o serviço que será realizado..."
                value={proposal.description}
                onChange={(e) => setProposal({ ...proposal, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-verde-100 flex items-center justify-center">
                <DollarSign className="text-primary" size={20} />
              </div>
              <h2 className="text-lg font-semibold">Itens e Serviços</h2>
            </div>
            <Button variant="outline" size="sm" onClick={addItem}>
              <Plus size={16} className="mr-2" />
              Adicionar Item
            </Button>
          </div>

          {proposal.items.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="mb-4">Nenhum item adicionado</p>
              <Button variant="outline" onClick={addItem}>
                <Plus size={18} className="mr-2" />
                Adicionar primeiro item
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {proposal.items.map((item, index) => (
                <div key={item.id} className="p-4 bg-muted/50 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Item {index + 1}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nome do item/serviço</Label>
                      <Input
                        placeholder="Ex: Palmeira Areca"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Input
                        placeholder="Detalhes adicionais"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Quantidade</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Preço unitário (R$)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-muted-foreground">Subtotal: </span>
                    <span className="font-semibold">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Total */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <span className="text-lg font-medium">Total da Proposta</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(calculateTotal())}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-verde-100 flex items-center justify-center">
              <Calendar className="text-primary" size={20} />
            </div>
            <h2 className="text-lg font-semibold">Observações</h2>
          </div>

          <Textarea
            placeholder="Condições de pagamento, prazo de execução, garantias..."
            value={proposal.notes}
            onChange={(e) => setProposal({ ...proposal, notes: e.target.value })}
            rows={4}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-end pb-8">
          <Button variant="outline" size="lg" onClick={handleSaveDraft}>
            <Save size={18} className="mr-2" />
            Salvar Rascunho
          </Button>
          <Button variant="hero" size="lg" onClick={handleSend}>
            <Send size={18} className="mr-2" />
            Enviar Proposta
          </Button>
        </div>
      </main>

      {/* Client Selection Dialog */}
      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Selecionar Cliente</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar cliente..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {filteredClients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => {
                    setProposal({ ...proposal, client });
                    setIsClientDialogOpen(false);
                    setClientSearch("");
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                    {client.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-medium">{client.name}</p>
                    <p className="text-sm text-muted-foreground">{client.email}</p>
                  </div>
                </button>
              ))}
              {filteredClients.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  Nenhum cliente encontrado
                </p>
              )}
            </div>
            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full" asChild>
                <Link to="/clientes" onClick={() => setIsClientDialogOpen(false)}>
                  <Plus size={18} className="mr-2" />
                  Cadastrar novo cliente
                </Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
