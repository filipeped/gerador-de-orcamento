import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useProposals, ProposalItem, ServiceType, SERVICE_TYPES } from "@/contexts/ProposalsContext";
import { useCatalog, CatalogItem } from "@/contexts/CatalogContext";
import { useAuth } from "@/contexts/AuthContext";
import { getSupabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Send,
  Check,
  User,
  Phone,
  Search,
  X,
  Minus,
  AlertTriangle,
  Crown,
  Camera,
  Image,
  Loader2,
  FileStack,
  Sparkles,
} from "lucide-react";

interface ProposalTemplate {
  id: string;
  name: string;
  description: string | null;
  service_type: ServiceType;
  items: Array<{
    name: string;
    description: string;
    quantity: number;
    unit_price: number;
  }>;
  notes: string | null;
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function NovaProposta() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createProposal, markAsSent, monthlyProposalsCount, monthlyLimit, canCreateProposal } = useProposals();
  const { items: catalogItems, getPrice } = useCatalog();
  const remainingProposals = monthlyLimit - monthlyProposalsCount;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingItemId, setUploadingItemId] = useState<number | null>(null);

  const [proposal, setProposal] = useState({
    clientName: "",
    clientPhone: "",
    serviceType: null as ServiceType | null,
    customServiceType: "", // Campo para especificar "Outro"
    items: [] as ProposalItem[],
    notes: "",
  });

  const [showCatalog, setShowCatalog] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogFilter, setCatalogFilter] = useState<"Todos" | "Plantas" | "Serviços">("Todos");
  const [showPhotoGallery, setShowPhotoGallery] = useState<number | null>(null);
  const [templates, setTemplates] = useState<ProposalTemplate[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);

  // Buscar templates do banco de dados
  useEffect(() => {
    const fetchTemplates = async () => {
      if (!user) return;

      try {
        const { data, error } = await getSupabase()
          .from("proposal_templates")
          .select("*")
          .or(`user_id.eq.${user.id},is_default.eq.true`)
          .order("is_default", { ascending: false });

        if (error) throw error;
        setTemplates(data || []);
      } catch (error) {
        console.error("Error fetching templates:", error);
      }
    };

    fetchTemplates();
  }, [user]);

  // Aplicar template
  const applyTemplate = (template: ProposalTemplate) => {
    const newItems: ProposalItem[] = template.items.map((item: any, index: number) => ({
      id: Date.now() + index,
      name: item.name || "",
      description: item.description || "",
      quantity: item.quantity || 1,
      unitPrice: Number(item.unit_price) || Number(item.unitPrice) || 0,
      photos: [],
    }));

    setProposal({
      ...proposal,
      serviceType: template.service_type,
      items: newItems,
      notes: template.notes || "",
    });

    setShowTemplates(false);
    toast.success(`Template "${template.name}" aplicado!`);
  };

  // Filter and sort catalog items: plants alphabetically first, then services
  const filteredCatalogItems = catalogItems
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(catalogSearch.toLowerCase());
      const isService = item.id >= 100 && item.id < 1000000000;
      const matchesCategory =
        catalogFilter === "Todos" ||
        (catalogFilter === "Serviços" && isService) ||
        (catalogFilter === "Plantas" && !isService);
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const aIsService = a.id >= 100 && a.id < 1000000000;
      const bIsService = b.id >= 100 && b.id < 1000000000;
      // Plants first, then services
      if (aIsService !== bIsService) {
        return aIsService ? 1 : -1;
      }
      // Within same category, sort alphabetically
      return a.name.localeCompare(b.name, "pt-BR");
    });

  const addItemFromCatalog = (catalogItem: CatalogItem) => {
    const existingIndex = proposal.items.findIndex(i => i.name === catalogItem.name);

    if (existingIndex >= 0) {
      // Increment quantity if item exists
      const updatedItems = [...proposal.items];
      updatedItems[existingIndex].quantity += 1;
      setProposal({ ...proposal, items: updatedItems });
    } else {
      // Add new item
      const newItem: ProposalItem = {
        id: Date.now(),
        name: catalogItem.name,
        description: "",
        quantity: 1,
        unitPrice: getPrice(catalogItem.id),
        imageUrl: catalogItem.imageUrl,
        photos: [],
      };
      setProposal({ ...proposal, items: [...proposal.items, newItem] });
    }
    toast.success(`${catalogItem.name} adicionado!`, { duration: 1000 });
  };

  const getItemQuantityInProposal = (name: string) => {
    const item = proposal.items.find(i => i.name === name);
    return item?.quantity || 0;
  };

  const addManualItem = () => {
    const newItem: ProposalItem = {
      id: Date.now(),
      name: "",
      description: "",
      quantity: 1,
      unitPrice: 0,
      photos: [],
    };
    setProposal({ ...proposal, items: [...proposal.items, newItem] });
  };

  // Upload de foto para o item
  const handlePhotoUpload = async (itemId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida");
      return;
    }

    // Validar tamanho (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 5MB");
      return;
    }

    setUploadingItemId(itemId);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await getSupabase().storage
        .from("proposal-photos")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = getSupabase().storage
        .from("proposal-photos")
        .getPublicUrl(fileName);

      // Adicionar foto ao item
      setProposal((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === itemId
            ? { ...item, photos: [...(item.photos || []), publicUrl] }
            : item
        ),
      }));

      toast.success("Foto adicionada!");
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
      toast.error("Erro ao fazer upload da foto");
    } finally {
      setUploadingItemId(null);
      // Limpar o input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Remover foto do item
  const removePhoto = (itemId: number, photoUrl: string) => {
    setProposal((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId
          ? { ...item, photos: (item.photos || []).filter((p) => p !== photoUrl) }
          : item
      ),
    }));
    toast.success("Foto removida");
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

  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!proposal.clientName.trim()) {
      toast.error("Digite o nome do cliente");
      return;
    }
    if (!proposal.serviceType) {
      toast.error("Selecione o tipo de servico");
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

    setIsSending(true);

    const serviceLabel = proposal.serviceType === "outro" && proposal.customServiceType.trim()
      ? proposal.customServiceType.trim()
      : SERVICE_TYPES[proposal.serviceType].label;

    const newProposal = await createProposal({
      client: {
        id: "",
        name: proposal.clientName.trim(),
        email: "",
        phone: proposal.clientPhone.trim(),
      },
      serviceType: proposal.serviceType,
      title: `${serviceLabel} - ${proposal.clientName.trim()}`,
      description: "",
      items: proposal.items.map(item => ({ ...item, id: "" })),
      notes: proposal.notes.trim(),
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });

    if (!newProposal) {
      toast.error("Erro ao criar orcamento. Tente novamente.");
      setIsSending(false);
      return;
    }

    await markAsSent(newProposal.id);

    const link = `${window.location.origin}/p/${newProposal.id}`;
    navigator.clipboard.writeText(link);

    toast.success("Orcamento criado! Link copiado.");
    navigate(`/propostas/${newProposal.id}`);
  };

  return (
    <div className="min-h-screen bg-muted flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/propostas"
              className="p-2 -ml-2 hover:bg-muted rounded-lg"
              aria-label="Voltar"
            >
              <ArrowLeft size={22} />
            </Link>
            <h1 className="text-lg font-semibold">Novo Orçamento</h1>
          </div>
          {templates.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTemplates(true)}
              className="gap-2"
            >
              <FileStack size={16} />
              <span className="hidden sm:inline">Templates</span>
            </Button>
          )}
        </div>
      </header>

      {/* Banner de limite de propostas */}
      {!canCreateProposal ? (
        <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <AlertTriangle className="text-destructive flex-shrink-0" size={20} />
            <div className="flex-1">
              <p className="text-sm font-medium text-destructive">
                Limite de {monthlyLimit} propostas/mês atingido
              </p>
              <p className="text-xs text-destructive/80">
                Faça upgrade para criar propostas ilimitadas
              </p>
            </div>
            <Link to="/upgrade">
              <Button size="sm" variant="destructive" className="gap-1">
                <Crown size={14} />
                Upgrade
              </Button>
            </Link>
          </div>
        </div>
      ) : remainingProposals <= 2 ? (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2">
          <div className="max-w-lg mx-auto flex items-center justify-between">
            <p className="text-sm text-amber-700">
              <span className="font-medium">{remainingProposals}</span> {remainingProposals === 1 ? "proposta restante" : "propostas restantes"} este mês
            </p>
            <Link to="/upgrade" className="text-xs text-amber-700 hover:underline font-medium">
              Ver planos
            </Link>
          </div>
        </div>
      ) : null}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32">
        <div className="max-w-lg mx-auto px-4 py-4 space-y-4">

          {/* Step 1: Client Info */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              1. Cliente
            </p>
            <div className="space-y-3">
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Nome do cliente"
                  value={proposal.clientName}
                  onChange={(e) => setProposal({ ...proposal, clientName: e.target.value })}
                  className="h-12 text-base pl-10"
                />
              </div>
              <div className="relative">
                <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Telefone (opcional)"
                  value={proposal.clientPhone}
                  onChange={(e) => setProposal({ ...proposal, clientPhone: e.target.value })}
                  className="h-12 text-base pl-10"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Service Type */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              2. Tipo de Serviço
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SERVICE_TYPES) as ServiceType[]).map((type) => {
                const service = SERVICE_TYPES[type];
                const isSelected = proposal.serviceType === type;
                return (
                  <button
                    key={type}
                    onClick={() => setProposal({ ...proposal, serviceType: type, customServiceType: type === "outro" ? proposal.customServiceType : "" })}
                    className={cn(
                      "p-3 rounded-xl border-2 transition-all text-center relative",
                      isSelected
                        ? "border-primary bg-verde-50"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <Check size={10} className="text-white" />
                      </div>
                    )}
                    <span className="text-xl block mb-1">{service.icon}</span>
                    <span className="font-medium text-xs">{service.label}</span>
                  </button>
                );
              })}
            </div>
            {proposal.serviceType === "outro" && (
              <div className="mt-3">
                <Input
                  placeholder="Especifique o tipo de serviço..."
                  value={proposal.customServiceType}
                  onChange={(e) => setProposal({ ...proposal, customServiceType: e.target.value })}
                  className="h-12 text-base"
                />
              </div>
            )}
          </div>

          {/* Step 3: Items */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              3. Itens do Orcamento
            </p>

            {proposal.items.length === 0 ? (
              <div className="space-y-2">
                <button
                  onClick={() => setShowCatalog(true)}
                  className="w-full h-16 border-2 border-dashed border-primary bg-verde-50 rounded-xl flex items-center justify-center text-primary hover:bg-verde-100 transition-colors gap-2"
                >
                  <Plus size={20} />
                  <span className="font-medium">Adicionar do Catálogo</span>
                </button>
                <button
                  onClick={addManualItem}
                  className="w-full h-12 border-2 border-dashed border-border rounded-xl flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Plus size={18} className="mr-2" />
                  <span className="text-sm font-medium">Adicionar Manual</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {proposal.items.map((item) => (
                  <div key={item.id} className="bg-muted/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Input
                        placeholder="Nome do item..."
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                        className="h-9 text-sm font-medium flex-1"
                      />
                      {/* Botão de adicionar foto */}
                      <label className="relative cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handlePhotoUpload(item.id, e)}
                          disabled={uploadingItemId === item.id}
                        />
                        <div className={cn(
                          "p-2 rounded-lg transition-colors",
                          (item.photos?.length || 0) > 0
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted"
                        )}>
                          {uploadingItemId === item.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Camera size={16} />
                          )}
                        </div>
                        {(item.photos?.length || 0) > 0 && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                            {item.photos?.length}
                          </span>
                        )}
                      </label>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Galeria de fotos do item */}
                    {(item.photos?.length || 0) > 0 && (
                      <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
                        {item.photos?.map((photo, idx) => (
                          <div key={idx} className="relative flex-shrink-0 group">
                            <img
                              src={photo}
                              alt={`Foto ${idx + 1}`}
                              className="w-14 h-14 object-cover rounded-lg border border-border"
                            />
                            <button
                              onClick={() => removePhoto(item.id, photo)}
                              className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <div className="flex items-center border rounded-lg bg-background">
                        <button
                          onClick={() => updateItem(item.id, "quantity", Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 flex items-center justify-center hover:bg-muted"
                        >
                          <Minus size={14} />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)}
                          className="w-10 h-8 text-center text-sm font-semibold bg-transparent border-x"
                        />
                        <button
                          onClick={() => updateItem(item.id, "quantity", item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-muted"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="flex-1 relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">R$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          value={item.unitPrice || ""}
                          onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                          className="h-8 pl-7 text-right text-sm font-semibold"
                        />
                      </div>
                      <span className="font-bold text-primary text-sm min-w-[70px] text-right">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => setShowCatalog(true)}
                    className="flex-1 h-10 border-2 border-dashed border-primary/50 rounded-lg flex items-center justify-center text-primary text-sm hover:bg-verde-50 transition-colors gap-1"
                  >
                    <Plus size={16} />
                    Catalogo
                  </button>
                  <button
                    onClick={addManualItem}
                    className="flex-1 h-10 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors text-sm gap-1"
                  >
                    <Plus size={16} />
                    Manual
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 4: Notes (optional) */}
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              4. Observacoes (opcional)
            </p>
            <textarea
              placeholder="Inclui preparacao do solo, adubacao inicial..."
              value={proposal.notes}
              onChange={(e) => setProposal({ ...proposal, notes: e.target.value })}
              className="w-full h-24 px-3 py-2 text-base border border-border rounded-xl bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>
      </main>

      {/* Fixed Bottom Bar */}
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
            onClick={handleSend}
            disabled={isSending || !canCreateProposal || !proposal.clientName.trim() || !proposal.serviceType || proposal.items.length === 0}
          >
            <Send size={20} className="mr-2" />
            {!canCreateProposal ? "Limite atingido" : isSending ? "Criando..." : "Criar Orcamento"}
          </Button>
        </div>
      </div>

      {/* Catalog Modal */}
      {showCatalog && (
        <div className="fixed inset-0 z-50 bg-black/70 sm:flex sm:items-center sm:justify-center sm:p-4" onClick={() => setShowCatalog(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 sm:relative sm:bottom-auto sm:left-auto sm:right-auto bg-background rounded-t-3xl sm:rounded-2xl max-h-[85vh] sm:max-h-[600px] sm:w-full sm:max-w-md flex flex-col animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-background pt-2 px-4 pb-3 sm:pt-4 rounded-t-3xl sm:rounded-t-2xl">
              <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto mb-4 sm:hidden" />

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Buscar plantas ou serviços..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="pl-11 h-12 rounded-xl bg-muted border-0 text-base"
                />
                {catalogSearch && (
                  <button
                    onClick={() => setCatalogSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-background rounded-full"
                  >
                    <X size={16} className="text-muted-foreground" />
                  </button>
                )}
              </div>

              {/* Filter Pills */}
              <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                {(["Todos", "Plantas", "Serviços"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCatalogFilter(cat)}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                      catalogFilter === cat
                        ? "bg-primary text-white shadow-md"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                  >
                    {cat === "Plantas" && "🌱 "}{cat === "Serviços" && "🛠️ "}{cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-4 pb-4">
              {filteredCatalogItems.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-4xl block mb-3">🔍</span>
                  <p className="text-muted-foreground">Nenhum item encontrado</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredCatalogItems.map((item) => {
                    const qtyInProposal = getItemQuantityInProposal(item.name);
                    return (
                      <button
                        key={item.id}
                        onClick={() => addItemFromCatalog(item)}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left",
                          qtyInProposal > 0
                            ? "bg-verde-50 border-2 border-primary"
                            : "bg-card border border-border hover:border-primary/50"
                        )}
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                          />
                        ) : (
                          <span className="text-2xl w-12 h-12 flex items-center justify-center flex-shrink-0">{item.image}</span>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-primary font-bold">{formatCurrency(getPrice(item.id))}</p>
                        </div>
                        {qtyInProposal > 0 ? (
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                              <span className="text-white text-sm font-bold">{qtyInProposal}</span>
                            </div>
                            <Check size={18} className="text-primary" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                            <Plus size={18} className="text-muted-foreground" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {proposal.items.length > 0 && (
              <div className="bg-background border-t p-4 safe-area-bottom">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">
                    {proposal.items.length} {proposal.items.length === 1 ? "item" : "itens"} selecionados
                  </span>
                  <span className="font-bold text-primary">{formatCurrency(calculateTotal())}</span>
                </div>
                <Button
                  onClick={() => setShowCatalog(false)}
                  className="w-full h-12"
                  variant="hero"
                >
                  Continuar
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <div className="fixed inset-0 z-50 bg-black/70 sm:flex sm:items-center sm:justify-center sm:p-4" onClick={() => setShowTemplates(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 sm:relative sm:bottom-auto sm:left-auto sm:right-auto bg-background rounded-t-3xl sm:rounded-2xl max-h-[85vh] sm:max-h-[600px] sm:w-full sm:max-w-md flex flex-col animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-background pt-2 px-4 pb-3 sm:pt-4 rounded-t-3xl sm:rounded-t-2xl border-b border-border">
              <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <FileStack className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Templates</h3>
                    <p className="text-xs text-muted-foreground">Comece com um modelo pronto</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="p-2 hover:bg-muted rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Templates List */}
            <div className="flex-1 overflow-y-auto p-4">
              {templates.length === 0 ? (
                <div className="text-center py-12">
                  <FileStack className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">Nenhum template disponivel</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => applyTemplate(template)}
                      className="w-full text-left p-4 bg-card border border-border rounded-xl hover:border-primary/50 hover:shadow-md transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium mb-1">{template.name}</p>
                          {template.description && (
                            <p className="text-xs text-muted-foreground mb-2">{template.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs px-2 py-0.5 bg-muted rounded-full">
                              {template.items.length} {template.items.length === 1 ? "item" : "itens"}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                              {SERVICE_TYPES[template.service_type]?.icon} {SERVICE_TYPES[template.service_type]?.label}
                            </span>
                          </div>
                        </div>
                        <Check size={18} className="text-muted-foreground/50" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
