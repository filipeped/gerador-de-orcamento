import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProposals, ProposalItem, ProposalClient } from "@/contexts/ProposalsContext";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Search,
  User,
  X,
  Save,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

export default function EditarProposta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProposal, updateProposal } = useProposals();

  const existingProposal = getProposal(id || "");

  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [proposal, setProposal] = useState({
    client: null as ProposalClient | null,
    title: "",
    items: [] as ProposalItem[],
  });

  // Load existing proposal data
  useEffect(() => {
    if (existingProposal) {
      setProposal({
        client: existingProposal.client,
        title: existingProposal.title,
        items: existingProposal.items,
      });
    }
  }, [existingProposal?.id]);

  const clients: ProposalClient[] = [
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

  const updateItem = (itemId: number, field: keyof ProposalItem, value: string | number) => {
    setProposal({
      ...proposal,
      items: proposal.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeItem = (itemId: number) => {
    setProposal({
      ...proposal,
      items: proposal.items.filter((item) => item.id !== itemId),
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

  const handleSave = () => {
    if (!proposal.client) {
      toast.error("Selecione um cliente");
      return;
    }
    if (proposal.items.length === 0) {
      toast.error("Adicione pelo menos um item");
      return;
    }

    const hasEmptyItem = proposal.items.some(item => !item.name || item.unitPrice === 0);
    if (hasEmptyItem) {
      toast.error("Preencha todos os itens");
      return;
    }

    updateProposal(id!, {
      client: proposal.client,
      title: proposal.title || `Proposta para ${proposal.client.name}`,
      description: existingProposal?.description || "",
      items: proposal.items,
      notes: existingProposal?.notes || "",
      validUntil: existingProposal?.validUntil || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });

    toast.success("Proposta atualizada!");
    navigate(`/propostas/${id}`);
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  const ClientSelector = () => (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input
          placeholder="Buscar cliente..."
          value={clientSearch}
          onChange={(e) => setClientSearch(e.target.value)}
          className="pl-10 h-12 text-base"
          autoFocus
        />
      </div>
      <div className="max-h-[50vh] overflow-y-auto space-y-1">
        {filteredClients.map((client) => (
          <button
            key={client.id}
            onClick={() => {
              setProposal({ ...proposal, client });
              setIsClientDialogOpen(false);
              setClientSearch("");
            }}
            className="w-full flex items-center gap-3 p-4 rounded-xl hover:bg-muted active:bg-muted/80 transition-colors text-left"
          >
            <div className="w-12 h-12 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold text-lg">
              {client.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-base truncate">{client.name}</p>
              <p className="text-sm text-muted-foreground truncate">{client.phone}</p>
            </div>
            <ChevronRight size={20} className="text-muted-foreground" />
          </button>
        ))}
        {filteredClients.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            Nenhum cliente encontrado
          </p>
        )}
      </div>
      <Button variant="outline" className="w-full h-12" asChild>
        <Link to="/clientes" onClick={() => setIsClientDialogOpen(false)}>
          <Plus size={18} className="mr-2" />
          Novo Cliente
        </Link>
      </Button>
    </div>
  );

  if (!existingProposal) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-lg p-8 text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Proposta não encontrada</h1>
          <p className="text-muted-foreground mb-4">
            Esta proposta pode ter sido excluída ou o link está incorreto.
          </p>
          <Button asChild>
            <Link to="/propostas">Voltar para Propostas</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted flex flex-col">
      {/* Simple Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="px-4 h-14 flex items-center gap-3">
          <Link
            to={`/propostas/${id}`}
            className="p-2 -ml-2 hover:bg-muted rounded-lg"
            aria-label="Voltar"
          >
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-lg font-semibold">Editar Proposta</h1>
        </div>
      </header>

      {/* Main Content - Scrollable */}
      <main className="flex-1 overflow-y-auto pb-32">
        <div className="max-w-lg mx-auto px-4 py-4 space-y-4">

          {/* Step 1: Select Client */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              1. Cliente
            </p>
            {proposal.client ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                    {proposal.client.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-medium">{proposal.client.name}</p>
                    <p className="text-sm text-muted-foreground">{proposal.client.phone}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setProposal({ ...proposal, client: null })}
                >
                  <X size={18} />
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="w-full h-14 text-base justify-start"
                onClick={() => setIsClientDialogOpen(true)}
              >
                <User size={20} className="mr-3 text-muted-foreground" />
                Selecionar cliente
              </Button>
            )}
          </div>

          {/* Step 2: Add Items */}
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                2. Itens
              </p>
              <Button variant="ghost" size="sm" onClick={addItem} className="h-8 px-2">
                <Plus size={16} className="mr-1" />
                Adicionar
              </Button>
            </div>

            {proposal.items.length === 0 ? (
              <button
                onClick={addItem}
                className="w-full h-24 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Plus size={24} className="mb-1" />
                <span className="text-sm font-medium">Adicionar item</span>
              </button>
            ) : (
              <div className="space-y-3">
                {proposal.items.map((item, index) => (
                  <div key={item.id} className="bg-muted/50 rounded-xl p-3 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Input
                        placeholder="Nome do item"
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                        className="h-11 text-base font-medium border-0 bg-transparent px-0 focus-visible:ring-0"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-destructive h-8 w-8 -mr-1"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateItem(item.id, "quantity", Math.max(1, item.quantity - 1))}
                          className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center font-bold text-lg hover:bg-muted"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.id, "quantity", item.quantity + 1)}
                          className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center font-bold text-lg hover:bg-muted"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex-1">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                            R$
                          </span>
                          <Input
                            type="number"
                            placeholder="0,00"
                            value={item.unitPrice || ""}
                            onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                            className="h-11 pl-10 text-base"
                          />
                        </div>
                      </div>
                    </div>
                    {item.quantity > 1 && item.unitPrice > 0 && (
                      <p className="text-right text-sm text-muted-foreground">
                        Subtotal: {formatCurrency(item.quantity * item.unitPrice)}
                      </p>
                    )}
                  </div>
                ))}

                <button
                  onClick={addItem}
                  className="w-full h-12 border border-dashed border-border rounded-xl flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Plus size={18} className="mr-2" />
                  <span className="text-sm font-medium">Mais um item</span>
                </button>
              </div>
            )}
          </div>

          {/* Optional: Title */}
          {proposal.items.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                3. Titulo (opcional)
              </p>
              <Input
                placeholder={proposal.client ? `Proposta para ${proposal.client.name}` : "Ex: Manutenção mensal"}
                value={proposal.title}
                onChange={(e) => setProposal({ ...proposal, title: e.target.value })}
                className="h-12 text-base"
              />
            </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Bar with Total */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 safe-area-bottom">
        <div className="max-w-lg mx-auto">
          {proposal.items.length > 0 && (
            <div className="flex items-center justify-between mb-3">
              <span className="text-muted-foreground">Total</span>
              <span className="text-2xl font-bold text-primary">
                {formatCurrency(calculateTotal())}
              </span>
            </div>
          )}
          <Button
            variant="hero"
            size="xl"
            className="w-full h-14 text-base"
            onClick={handleSave}
            disabled={!proposal.client || proposal.items.length === 0}
          >
            <Save size={20} className="mr-2" />
            Salvar Alterações
          </Button>
        </div>
      </div>

      {/* Client Selection - Dialog on desktop, Drawer on mobile */}
      {isMobile ? (
        <Drawer open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Selecionar Cliente</DrawerTitle>
            </DrawerHeader>
            <div className="px-4 pb-6">
              <ClientSelector />
            </div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Selecionar Cliente</DialogTitle>
            </DialogHeader>
            <ClientSelector />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
