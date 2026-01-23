import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProposals, ProposalItem } from "@/contexts/ProposalsContext";
import {
  ArrowLeft,
  Plus,
  Trash2,
  User,
  Phone,
  AlertCircle,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function EditarProposta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProposal, updateProposal } = useProposals();

  const existingProposal = getProposal(id || "");

  const [proposal, setProposal] = useState({
    clientName: "",
    clientPhone: "",
    title: "",
    items: [] as ProposalItem[],
  });

  // Load existing proposal data
  useEffect(() => {
    if (existingProposal) {
      setProposal({
        clientName: existingProposal.client?.name || "",
        clientPhone: existingProposal.client?.phone || "",
        title: existingProposal.title,
        items: existingProposal.items,
      });
    }
  }, [existingProposal?.id]);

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

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "").slice(0, 11);
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
  };

  const handleSave = () => {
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
      client: {
        id: existingProposal?.client?.id || Date.now(),
        name: proposal.clientName || "Cliente",
        phone: proposal.clientPhone || "",
        email: existingProposal?.client?.email || "",
      },
      title: proposal.title || `Proposta para ${proposal.clientName || "Cliente"}`,
      description: existingProposal?.description || "",
      items: proposal.items,
      notes: existingProposal?.notes || "",
      validUntil: existingProposal?.validUntil || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });

    toast.success("Proposta atualizada!");
    navigate(`/propostas/${id}`);
  };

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

          {/* Step 1: Cliente */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              1. Cliente
            </p>
            <div className="space-y-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Nome do cliente"
                  value={proposal.clientName}
                  onChange={(e) => setProposal({ ...proposal, clientName: e.target.value })}
                  className="pl-10 h-12 text-base"
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="(11) 99999-9999"
                  value={proposal.clientPhone}
                  onChange={(e) => setProposal({ ...proposal, clientPhone: formatPhone(e.target.value) })}
                  className="pl-10 h-12 text-base"
                />
              </div>
            </div>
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
                placeholder={proposal.clientName ? `Proposta para ${proposal.clientName}` : "Ex: Manutenção mensal"}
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
            disabled={proposal.items.length === 0}
          >
            <Save size={20} className="mr-2" />
            Salvar Alterações
          </Button>
        </div>
      </div>

    </div>
  );
}
