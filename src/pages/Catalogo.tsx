import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useCatalog } from "@/contexts/CatalogContext";
import {
  Search,
  Plus,
  Minus,
  X,
  Check,
  Trash2,
  ShoppingBag,
  Pencil,
  AlertTriangle,
  ImageIcon,
  Upload,
  Loader2,
  Sprout,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { uploadImage } from "@/lib/storage";

export default function Catalogo() {
  const navigate = useNavigate();
  const { items, cart, updatePrice, getPrice, addToCart, removeFromCart, updateCartQuantity, clearCart, getCartTotal, addItem, updateItem, deleteItem } = useCatalog();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | "Plantas" | "Serviços">("Todos");
  const [editingPrice, setEditingPrice] = useState<number | null>(null);
  const [tempPrice, setTempPrice] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", category: "Plantas", price: "", imageUrl: "" });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Edit item state
  const [showEditItem, setShowEditItem] = useState(false);
  const [editItem, setEditItem] = useState<{
    id: number;
    name: string;
    category: string;
    price: string;
    imageUrl: string;
    hasSizes: boolean;
    priceP: string;
    priceM: string;
    priceG: string;
  } | null>(null);

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);

  // Size selector state
  const [sizeSelector, setSizeSelector] = useState<typeof items[0] | null>(null);

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const isService = item.category === "Serviços";
    const matchesCategory =
      selectedCategory === "Todos" ||
      (selectedCategory === "Serviços" && isService) ||
      (selectedCategory === "Plantas" && !isService);
    return matchesSearch && matchesCategory;
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const handleSavePrice = (id: number) => {
    const price = parseFloat(tempPrice) || 0;
    if (price > 0) {
      updatePrice(id, price);
      toast.success("Preço atualizado!", { duration: 1500 });
    }
    setEditingPrice(null);
  };

  const handleAddToCart = (item: typeof items[0]) => {
    // Se tem tamanhos, mostra seletor
    if (item.sizePrices) {
      setSizeSelector(item);
      return;
    }
    addToCart(item, 1);
    toast.success(`${item.name} adicionado!`, { duration: 1000 });
  };

  const handleAddWithSize = (item: typeof items[0], size: "P" | "M" | "G") => {
    const price = item.sizePrices![size];
    // Cria uma cópia do item com o tamanho e preço selecionado
    const itemWithSize = {
      ...item,
      size,
      defaultPrice: price,
    };
    addToCart(itemWithSize, 1);
    toast.success(`${item.name} (${size}) adicionado!`, { duration: 1000 });
    setSizeSelector(null);
  };

  const handleImageUpload = async (file: File, isEdit: boolean = false) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 2MB");
      return;
    }

    setIsUploading(true);
    const url = await uploadImage(file, "catalog");
    setIsUploading(false);

    if (url) {
      if (isEdit && editItem) {
        setEditItem({ ...editItem, imageUrl: url });
      } else {
        setNewItem({ ...newItem, imageUrl: url });
      }
      toast.success("Imagem enviada!");
    } else {
      toast.error("Erro ao enviar imagem");
    }
  };

  const handleAddCustomItem = () => {
    if (!newItem.name.trim()) {
      toast.error("Digite o nome do item");
      return;
    }
    const price = parseFloat(newItem.price) || 0;
    if (price <= 0) {
      toast.error("Digite um preço válido");
      return;
    }
    addItem(newItem.name.trim(), newItem.category, price, newItem.imageUrl.trim() || undefined);
    toast.success("Item adicionado!");
    setNewItem({ name: "", category: "Plantas", price: "", imageUrl: "" });
    setShowAddItem(false);
  };

  const handleOpenEdit = (item: typeof items[0]) => {
    setEditItem({
      id: item.id,
      name: item.name,
      category: item.category,
      price: getPrice(item.id).toString(),
      imageUrl: item.imageUrl || "",
      hasSizes: !!item.sizePrices,
      priceP: item.sizePrices?.P.toString() || "",
      priceM: item.sizePrices?.M.toString() || "",
      priceG: item.sizePrices?.G.toString() || "",
    });
    setShowEditItem(true);
  };

  const handleSaveEdit = () => {
    if (!editItem) return;
    if (!editItem.name.trim()) {
      toast.error("Digite o nome do item");
      return;
    }

    if (editItem.hasSizes) {
      const priceP = parseFloat(editItem.priceP) || 0;
      const priceM = parseFloat(editItem.priceM) || 0;
      const priceG = parseFloat(editItem.priceG) || 0;
      if (priceP <= 0 || priceM <= 0 || priceG <= 0) {
        toast.error("Digite preços válidos para P, M e G");
        return;
      }
      updateItem(editItem.id, {
        name: editItem.name.trim(),
        category: editItem.category,
        imageUrl: editItem.imageUrl.trim() || undefined,
        sizePrices: { P: priceP, M: priceM, G: priceG },
      });
    } else {
      const price = parseFloat(editItem.price) || 0;
      if (price <= 0) {
        toast.error("Digite um preço válido");
        return;
      }
      updateItem(editItem.id, {
        name: editItem.name.trim(),
        category: editItem.category,
        price,
        imageUrl: editItem.imageUrl.trim() || undefined,
      });
    }
    toast.success("Item atualizado!");
    setShowEditItem(false);
    setEditItem(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteItem(deleteConfirm.id);
    toast.success("Item removido do catálogo!");
    setDeleteConfirm(null);
  };

  const getCartItemQuantity = (catalogId: number) => {
    return cart.find((c) => c.catalogId === catalogId)?.quantity || 0;
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="pb-4">
          <p className="text-xs font-medium text-emerald-600 mb-0.5">Catalogo</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Meus Itens
          </h1>
        </header>

        {/* Search Header */}
        <div className="sticky top-14 z-10 bg-neutral-50 -mx-4 px-4 pt-1 pb-3">
        <div className="relative mb-3">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <Input
            placeholder="Buscar no catalogo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-11 pr-12 h-11 rounded-xl bg-white border border-neutral-200 text-sm"
          />
          {searchTerm ? (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-neutral-100 rounded-full"
            >
              <X size={16} className="text-neutral-400" />
            </button>
          ) : (
            <button
              onClick={() => setShowAddItem(true)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <Plus size={18} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2">
          {(["Todos", "Plantas", "Serviços"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                selectedCategory === cat
                  ? "bg-emerald-500 text-white"
                  : "text-neutral-500 hover:bg-neutral-100 active:bg-neutral-200"
              )}
            >
              {cat === "Plantas" && <Sprout size={12} className="inline mr-1" />}
              {cat === "Serviços" && <Wrench size={12} className="inline mr-1" />}
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-2 pb-28 mt-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-neutral-200/80">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
              <Search className="w-5 h-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-neutral-900 mb-1">Nenhum item encontrado</p>
            <p className="text-xs text-neutral-500 mb-4">Adicione itens ao seu catalogo</p>
            <button
              onClick={() => setShowAddItem(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full text-sm font-medium transition-colors"
            >
              <Plus size={16} />
              Adicionar Item
            </button>
          </div>
        ) : (
          filteredItems.map((item) => {
            const inCart = getCartItemQuantity(item.id);
            const price = getPrice(item.id);
            const isEditing = editingPrice === item.id;

            return (
              <div
                key={item.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl transition-all",
                  inCart > 0
                    ? "bg-emerald-50 border-2 border-emerald-500"
                    : "bg-white border border-neutral-200/80"
                )}
              >
                {/* Image or Emoji */}
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  />
                ) : (
                  <span className="text-2xl w-12 h-12 flex items-center justify-center flex-shrink-0">{item.image}</span>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {item.name}
                    {item.size && <span className="ml-1 text-xs text-neutral-500">({item.size})</span>}
                  </p>

                  {/* Price */}
                  {isEditing ? (
                    <div className="flex items-center gap-1 mt-1">
                      <div className="relative flex-1 max-w-[100px]">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">R$</span>
                        <Input
                          type="number"
                          value={tempPrice}
                          onChange={(e) => setTempPrice(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSavePrice(item.id)}
                          className="h-8 pl-7 text-sm font-semibold"
                          autoFocus
                        />
                      </div>
                      <button
                        onClick={() => handleSavePrice(item.id)}
                        className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => setEditingPrice(null)}
                        className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        if (!item.sizePrices) {
                          setEditingPrice(item.id);
                          setTempPrice(price.toString());
                        }
                      }}
                      className={cn(
                        "text-emerald-600 font-bold text-sm",
                        !item.sizePrices && "hover:underline"
                      )}
                    >
                      {formatCurrency(item.sizePrices?.P ?? price)}
                      {item.unit && <span className="text-xs font-normal text-neutral-500">/{item.unit}</span>}
                    </button>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {inCart === 0 && (
                    <>
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="w-8 h-8 rounded-lg text-neutral-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ id: item.id, name: item.name })}
                        className="w-8 h-8 rounded-lg text-neutral-500 hover:bg-destructive hover:text-white flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}

                  {inCart > 0 ? (
                    <div className="flex items-center bg-emerald-500 rounded-lg">
                      <button
                        onClick={() => updateCartQuantity(item.id, inCart - 1)}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/10 rounded-l-lg"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center text-white font-bold text-sm">{inCart}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, inCart + 1)}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/10 rounded-r-lg"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center hover:bg-primary/90 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-20 left-0 right-0 px-4 z-20">
          <div className="max-w-lg mx-auto">
            <button
              onClick={() => setShowCart(true)}
              className="w-full h-14 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center justify-between px-5 hover:bg-primary/90 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <ShoppingBag size={22} />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-white text-primary text-xs font-bold rounded-full flex items-center justify-center">
                    {totalCartItems}
                  </span>
                </div>
                <span className="font-medium">Ver orçamento</span>
              </div>
              <span className="font-bold text-lg">{formatCurrency(getCartTotal())}</span>
            </button>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/70" onClick={() => setShowCart(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 bg-background rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-4 pb-3">
              <div className="w-12 h-1.5 bg-neutral-300/30 rounded-full mx-auto mb-4" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">Seu Orçamento</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={`${item.catalogId}-${item.size || ''}`} className="flex items-center gap-3 bg-neutral-50 rounded-xl p-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <span className="text-xl">{item.image}</span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {item.name}
                        {item.size && <span className="ml-1 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">{item.size}</span>}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.quantity}{item.unit ? item.unit : 'x'} {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="font-bold text-sm">{formatCurrency(item.price * item.quantity)}</p>
                    <button
                      onClick={() => removeFromCart(item.catalogId)}
                      className="w-8 h-8 rounded-lg hover:bg-destructive/10 text-neutral-500 hover:text-destructive flex items-center justify-center transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t p-4 space-y-3 bg-background">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Total</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(getCartTotal())}</span>
              </div>
              <Button
                onClick={() => {
                  setShowCart(false);
                  navigate("/propostas/nova", { state: { fromCatalog: true } });
                }}
                className="w-full h-12"
                variant="hero"
              >
                Criar Orçamento
              </Button>
              <button
                onClick={() => {
                  clearCart();
                  setShowCart(false);
                  toast.success("Carrinho limpo");
                }}
                className="w-full text-sm text-neutral-500 hover:text-destructive transition-colors"
              >
                Limpar tudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddItem && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center" onClick={() => setShowAddItem(false)}>
          <div
            className="bg-background rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-4 pb-3 sm:pt-4">
              <div className="w-12 h-1.5 bg-neutral-300/30 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">Novo Item</h2>
                <button
                  onClick={() => setShowAddItem(false)}
                  className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="px-4 pb-4 space-y-4">
              {/* Category */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setNewItem({ ...newItem, category: "Plantas" })}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center",
                    newItem.category === "Plantas"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-border"
                  )}
                >
                  <Sprout size={24} className="mx-auto mb-1 text-emerald-600" />
                  <span className="font-medium text-sm">Planta</span>
                </button>
                <button
                  onClick={() => setNewItem({ ...newItem, category: "Serviços" })}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center",
                    newItem.category === "Serviços"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-border"
                  )}
                >
                  <Wrench size={24} className="mx-auto mb-1 text-neutral-500" />
                  <span className="font-medium text-sm">Serviço</span>
                </button>
              </div>

              {/* Name */}
              <Input
                placeholder={newItem.category === "Plantas" ? "Nome da planta..." : "Nome do serviço..."}
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="h-12 rounded-xl"
              />

              {/* Price */}
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">R$</span>
                <Input
                  type="number"
                  placeholder="0,00"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                  className="h-12 pl-11 rounded-xl font-semibold"
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file, false);
                  }}
                />
                {newItem.imageUrl ? (
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                    <img
                      src={newItem.imageUrl}
                      alt="Preview"
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Imagem enviada</p>
                      <button
                        onClick={() => setNewItem({ ...newItem, imageUrl: "" })}
                        className="text-xs text-destructive hover:underline"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full h-24 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-50/50 transition-colors"
                  >
                    {isUploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-neutral-500" />
                        <span className="text-sm text-neutral-500">Enviar foto (opcional)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <Button
                onClick={handleAddCustomItem}
                className="w-full h-12"
                variant="hero"
                disabled={!newItem.name.trim() || !newItem.price || isUploading}
              >
                Adicionar ao Catálogo
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditItem && editItem && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center" onClick={() => { setShowEditItem(false); setEditItem(null); }}>
          <div
            className="bg-background rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-4 pb-3 sm:pt-4">
              <div className="w-12 h-1.5 bg-neutral-300/30 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">Editar Item</h2>
                <button
                  onClick={() => { setShowEditItem(false); setEditItem(null); }}
                  className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="px-4 pb-4 space-y-4">
              {/* Name */}
              <Input
                placeholder="Nome do item..."
                value={editItem.name}
                onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                className="h-12 rounded-xl"
              />

              {/* Price */}
              {editItem.hasSizes ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-neutral-500">Preços por tamanho</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block text-center">P</label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">R$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          value={editItem.priceP}
                          onChange={(e) => setEditItem({ ...editItem, priceP: e.target.value })}
                          className="h-10 pl-7 rounded-lg font-semibold text-center"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block text-center">M</label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">R$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          value={editItem.priceM}
                          onChange={(e) => setEditItem({ ...editItem, priceM: e.target.value })}
                          className="h-10 pl-7 rounded-lg font-semibold text-center"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block text-center">G</label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">R$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          value={editItem.priceG}
                          onChange={(e) => setEditItem({ ...editItem, priceG: e.target.value })}
                          className="h-10 pl-7 rounded-lg font-semibold text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">R$</span>
                  <Input
                    type="number"
                    placeholder="0,00"
                    value={editItem.price}
                    onChange={(e) => setEditItem({ ...editItem, price: e.target.value })}
                    className="h-12 pl-11 rounded-xl font-semibold"
                  />
                </div>
              )}

              {/* Image Upload */}
              <div className="space-y-2">
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file, true);
                  }}
                />
                {editItem.imageUrl ? (
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                    <img
                      src={editItem.imageUrl}
                      alt="Preview"
                      className="w-16 h-16 rounded-lg object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Imagem atual</p>
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() => editFileInputRef.current?.click()}
                          className="text-xs text-primary hover:underline"
                        >
                          Trocar
                        </button>
                        <button
                          onClick={() => setEditItem({ ...editItem, imageUrl: "" })}
                          className="text-xs text-destructive hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full h-24 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-50/50 transition-colors"
                  >
                    {isUploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-neutral-500" />
                        <span className="text-sm text-neutral-500">Enviar foto (máx. 2MB)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <Button
                onClick={handleSaveEdit}
                className="w-full h-12"
                variant="hero"
                disabled={!editItem.name.trim() || !editItem.price}
              >
                Salvar Alterações
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div
            className="bg-background rounded-2xl w-full max-w-sm animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="font-bold text-lg mb-2">Excluir Item?</h2>
              <p className="text-neutral-500 mb-6">
                Tem certeza que deseja excluir <strong>"{deleteConfirm.name}"</strong> do catálogo?
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => setDeleteConfirm(null)}
                >
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1 h-12"
                  onClick={handleConfirmDelete}
                >
                  Excluir
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Size Selector Modal */}
      {sizeSelector && sizeSelector.sizePrices && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center" onClick={() => setSizeSelector(null)}>
          <div
            className="bg-background rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-4 pb-3 sm:pt-4">
              <div className="w-12 h-1.5 bg-neutral-300/30 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">Escolha o Tamanho</h2>
                <button
                  onClick={() => setSizeSelector(null)}
                  className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="px-4 pb-6">
              {/* Item Info */}
              <div className="flex items-center gap-3 mb-4 p-3 bg-muted rounded-xl">
                {sizeSelector.imageUrl ? (
                  <img src={sizeSelector.imageUrl} alt={sizeSelector.name} className="w-14 h-14 rounded-lg object-cover" />
                ) : (
                  <span className="text-3xl w-14 h-14 flex items-center justify-center">{sizeSelector.image}</span>
                )}
                <div>
                  <p className="font-semibold">{sizeSelector.name}</p>
                  <p className="text-sm text-neutral-500">Selecione o tamanho</p>
                </div>
              </div>

              {/* Size Options */}
              <div className="grid grid-cols-3 gap-3">
                {(["P", "M", "G"] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => handleAddWithSize(sizeSelector, size)}
                    className="flex flex-col items-center p-4 rounded-xl border-2 border-border hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                  >
                    <span className="text-2xl font-bold text-primary mb-1">{size}</span>
                    <span className="text-xs text-neutral-500 mb-2">
                      {size === "P" ? "Pequeno" : size === "M" ? "Médio" : "Grande"}
                    </span>
                    <span className="font-bold text-sm">
                      {formatCurrency(sizeSelector.sizePrices![size])}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
