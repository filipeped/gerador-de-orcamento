import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useProposals, ProposalItem } from "@/contexts/ProposalsContext";
import { useCatalog, CatalogItem } from "@/contexts/CatalogContext";
import {
  ArrowLeft,
  Plus,
  Trash2,
  User,
  Phone,
  AlertCircle,
  Save,
  Search,
  X,
  Leaf,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function EditarProposta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProposal, updateProposal } = useProposals();
  const { items: catalogItems, getPrice } = useCatalog();

  const existingProposal = getProposal(id || "");

  const [proposal, setProposal] = useState({
    clientName: "",
    clientPhone: "",
    title: "",
    items: [] as ProposalItem[],
  });

  const [showCatalog, setShowCatalog] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogFilter, setCatalogFilter] = useState<"Plantas" | "Serviços">("Plantas");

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
      id: String(Date.now()),
      name: "",
      description: "",
      quantity: 1,
      unitPrice: 0,
    };
    setProposal({ ...proposal, items: [...proposal.items, newItem] });
  };

  const updateItem = (itemId: string, field: keyof ProposalItem, value: string | number) => {
    setProposal({
      ...proposal,
      items: proposal.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item
      ),
    });
  };

  const removeItem = (itemId: string) => {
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

  // Filter catalog items
  const filteredCatalogItems = catalogItems
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(catalogSearch.toLowerCase());
      const isService = item.category === "Serviços";
      const matchesCategory =
        (catalogFilter === "Serviços" && isService) ||
        (catalogFilter === "Plantas" && !isService);
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const addItemFromCatalog = (catalogItem: CatalogItem) => {
    const existingIndex = proposal.items.findIndex(i => i.name === catalogItem.name);

    if (existingIndex >= 0) {
      const updatedItems = [...proposal.items];
      updatedItems[existingIndex].quantity += 1;
      setProposal({ ...proposal, items: updatedItems });
    } else {
      const newItem: ProposalItem = {
        id: String(Date.now()),
        name: catalogItem.name,
        description: "",
        quantity: 1,
        unitPrice: getPrice(catalogItem.id),
        imageUrl: catalogItem.imageUrl,
        photos: [],
        unit: catalogItem.unit || "un",
        nomeCientifico: catalogItem.nomeCientifico,
      };
      setProposal({ ...proposal, items: [...proposal.items, newItem] });
    }
    toast.success(`${catalogItem.name} adicionado!`, { duration: 1000 });
  };

  const getItemQuantityInProposal = (name: string) => {
    const item = proposal.items.find(i => i.name === name);
    return item?.quantity || 0;
  };

  const handleSave = async () => {
    if (proposal.items.length === 0) {
      toast.error("Adicione pelo menos um item");
      return;
    }

    const hasEmptyItem = proposal.items.some(item => !item.name || item.unitPrice === 0);
    if (hasEmptyItem) {
      toast.error("Preencha todos os itens");
      return;
    }

    const total = proposal.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    console.log("📝 Salvando proposta:", { id, items: proposal.items, total });

    await updateProposal(id!, {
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
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
        <div className="px-3 sm:px-4 h-14 sm:h-16 flex items-center gap-2 sm:gap-3 max-w-lg mx-auto">
          <Link
            to={`/propostas/${id}`}
            className="p-2 -ml-2 hover:bg-neutral-100 active:bg-neutral-200 rounded-lg sm:rounded-xl transition-colors"
            aria-label="Voltar"
          >
            <ArrowLeft size={20} className="text-neutral-600" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-neutral-900">Editar Proposta</h1>
            {proposal.clientName && (
              <p className="text-[11px] sm:text-xs text-neutral-500 truncate">{proposal.clientName}</p>
            )}
          </div>
        </div>
      </header>

      {/* Main Content - Scrollable */}
      <main className="flex-1 overflow-y-auto pb-36 sm:pb-44">
        <div className="max-w-lg mx-auto px-3 sm:px-4 py-4 space-y-3 sm:space-y-4">

          {/* Step 1: Cliente */}
          <div className="bg-white rounded-xl sm:rounded-2xl border border-neutral-200 p-3 sm:p-4 shadow-sm animate-card-in">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">
              Cliente
            </p>
            <div className="space-y-2.5">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <Input
                  placeholder="Nome do cliente"
                  value={proposal.clientName}
                  onChange={(e) => setProposal({ ...proposal, clientName: e.target.value })}
                  className="pl-10 h-11 sm:h-12 text-sm sm:text-base rounded-lg sm:rounded-xl border-neutral-200"
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <Input
                  placeholder="(11) 99999-9999"
                  value={proposal.clientPhone}
                  onChange={(e) => setProposal({ ...proposal, clientPhone: formatPhone(e.target.value) })}
                  className="pl-10 h-11 sm:h-12 text-sm sm:text-base rounded-lg sm:rounded-xl border-neutral-200"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Add Items */}
          <div className="bg-white rounded-xl sm:rounded-2xl border border-neutral-200 p-3 sm:p-4 shadow-sm animate-card-in stagger-1">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
                Itens
              </p>
              {proposal.items.length > 0 && (
                <span className="text-xs text-neutral-400">{proposal.items.length} {proposal.items.length === 1 ? 'item' : 'itens'}</span>
              )}
            </div>

            {proposal.items.length === 0 ? (
              <button
                onClick={() => setShowCatalog(true)}
                className="w-full h-20 sm:h-24 border-2 border-dashed border-neutral-300 bg-neutral-50 rounded-lg sm:rounded-xl flex flex-col items-center justify-center text-neutral-500 hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-600 transition-all active:scale-[0.98]"
              >
                <Plus size={22} className="mb-1" />
                <span className="text-xs sm:text-sm font-medium">Adicionar do Catálogo</span>
              </button>
            ) : (
              <div className="space-y-2.5">
                {proposal.items.map((item, index) => (
                  <div key={item.id} className="bg-neutral-50 rounded-lg sm:rounded-xl p-2.5 sm:p-3 border border-neutral-100">
                    {/* Item Header with Image */}
                    <div className="flex items-start gap-2.5 sm:gap-3 mb-2.5">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-11 h-11 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                          <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-semibold text-neutral-900 truncate">
                          {item.name}
                        </p>
                        {item.unitPrice > 0 && (
                          <p className="text-xs text-emerald-600 font-medium">
                            {item.quantity > 1 ? `${item.quantity}x ${formatCurrency(item.unitPrice)} = ` : ''}{formatCurrency(item.quantity * item.unitPrice)}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-neutral-400 hover:text-red-500 hover:bg-red-50 h-7 w-7 sm:h-8 sm:w-8 rounded-lg -mr-1"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>

                    {/* Quantity and Price Controls */}
                    <div className="flex items-center gap-2 sm:gap-3 bg-white rounded-lg p-1.5 sm:p-2 border border-neutral-200">
                      <div className="flex items-center gap-0.5 sm:gap-1">
                        <button
                          onClick={() => updateItem(item.id, "quantity", Math.max(1, item.quantity - 1))}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-neutral-100 hover:bg-neutral-200 active:bg-neutral-300 flex items-center justify-center font-bold text-neutral-600 transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 sm:w-10 text-center font-bold text-base sm:text-lg">{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.id, "quantity", item.quantity + 1)}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-emerald-100 hover:bg-emerald-200 active:bg-emerald-300 flex items-center justify-center font-bold text-emerald-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="h-5 sm:h-6 w-px bg-neutral-200" />
                      <div className="flex-1 relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-neutral-400 text-xs sm:text-sm font-medium">
                          R$
                        </span>
                        <Input
                          type="number"
                          placeholder="0,00"
                          value={item.unitPrice || ""}
                          onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                          className="h-8 sm:h-9 pl-8 sm:pl-9 text-sm sm:text-base font-semibold border-0 bg-transparent focus-visible:ring-0"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={() => setShowCatalog(true)}
                  className="w-full h-10 sm:h-12 border-2 border-dashed border-neutral-200 rounded-lg sm:rounded-xl flex items-center justify-center text-neutral-500 hover:border-emerald-400 hover:text-emerald-600 hover:bg-emerald-50/50 transition-all active:scale-[0.98]"
                >
                  <Plus size={16} className="mr-1.5" />
                  <span className="text-xs sm:text-sm font-medium">Adicionar mais itens</span>
                </button>
              </div>
            )}
          </div>

          {/* Optional: Title */}
          {proposal.items.length > 0 && (
            <div className="bg-white rounded-xl sm:rounded-2xl border border-neutral-200 p-3 sm:p-4 shadow-sm">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">
                Título <span className="text-neutral-400 font-normal">(opcional)</span>
              </p>
              <Input
                placeholder={proposal.clientName ? `Proposta para ${proposal.clientName}` : "Ex: Manutenção mensal"}
                value={proposal.title}
                onChange={(e) => setProposal({ ...proposal, title: e.target.value })}
                className="h-11 sm:h-12 text-sm sm:text-base rounded-lg sm:rounded-xl border-neutral-200"
              />
            </div>
          )}
        </div>
      </main>

      {/* Fixed Bottom Bar with Total */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] safe-area-bottom">
        <div className="max-w-lg mx-auto p-3 sm:p-4">
          {proposal.items.length > 0 && (
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] sm:text-xs text-neutral-500 font-medium uppercase tracking-wide">Total</span>
                <p className="text-[10px] sm:text-xs text-neutral-400">{proposal.items.length} {proposal.items.length === 1 ? 'item' : 'itens'}</p>
              </div>
              <span className="text-xl sm:text-2xl font-bold text-emerald-600">
                {formatCurrency(calculateTotal())}
              </span>
            </div>
          )}
          <Button
            size="lg"
            className="w-full h-12 sm:h-14 text-sm sm:text-base"
            onClick={handleSave}
            disabled={proposal.items.length === 0}
          >
            <Save size={18} className="mr-2" />
            Salvar Alterações
          </Button>
        </div>
      </div>

      {/* Catalog Modal */}
      {showCatalog && (
        <div className="fixed inset-0 z-50 bg-black/70 sm:flex sm:items-center sm:justify-center sm:p-4" onClick={() => setShowCatalog(false)}>
          <div
            className="fixed top-12 bottom-0 left-0 right-0 sm:relative sm:top-auto sm:bottom-auto sm:left-auto sm:right-auto bg-background rounded-t-2xl sm:rounded-2xl sm:max-h-[600px] sm:w-full sm:max-w-md flex flex-col animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-3 sm:p-4 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-base">Adicionar do Catálogo</h3>
                <button
                  onClick={() => setShowCatalog(false)}
                  className="p-1.5 hover:bg-muted rounded-lg transition-colors"
                >
                  <X size={20} className="text-muted-foreground" />
                </button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar plantas ou serviços..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="pl-9 sm:pl-11 h-10 sm:h-12 rounded-lg sm:rounded-xl bg-muted border-0 text-sm sm:text-base"
                />
                {catalogSearch && (
                  <button
                    onClick={() => setCatalogSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-background rounded-full"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Filter Pills */}
              <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                {([
                  { value: "Plantas", label: "Plantas" },
                  { value: "Serviços", label: "Serviços e Materiais" },
                ] as const).map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setCatalogFilter(cat.value)}
                    className={cn(
                      "px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                      catalogFilter === cat.value
                        ? "bg-primary text-white shadow-md"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-3 sm:pb-4 min-h-0">
              {filteredCatalogItems.length === 0 ? (
                <div className="text-center py-8 sm:py-12">
                  <span className="text-3xl sm:text-4xl block mb-2 sm:mb-3">🔍</span>
                  <p className="text-muted-foreground text-sm sm:text-base">Nenhum item encontrado</p>
                </div>
              ) : (
                <div className="space-y-1.5 sm:space-y-2 pt-3">
                  {filteredCatalogItems.map((item) => {
                    const qtyInProposal = getItemQuantityInProposal(item.name);
                    const isService = item.category === "Serviços";
                    return (
                      <button
                        key={item.id}
                        onClick={() => addItemFromCatalog(item)}
                        className={cn(
                          "w-full flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-all text-left",
                          qtyInProposal > 0
                            ? "bg-verde-50 border-2 border-primary"
                            : "bg-muted/50 hover:bg-muted border-2 border-transparent"
                        )}
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                            {isService ? (
                              <Wrench className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <Leaf className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm sm:text-base truncate">{item.name}</p>
                          <p className="text-xs sm:text-sm text-primary font-semibold">
                            {formatCurrency(getPrice(item.id))}
                          </p>
                        </div>
                        {qtyInProposal > 0 && (
                          <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
                            {qtyInProposal}x
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 sm:p-4 border-t border-border pb-6 sm:pb-4 flex-shrink-0">
              <Button
                onClick={() => setShowCatalog(false)}
                className="w-full h-10 sm:h-12"
                variant="default"
              >
                Concluir
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
