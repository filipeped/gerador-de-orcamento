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
  Upload,
  Loader2,
  Sprout,
  Wrench,
  Package,
  MoreVertical,
  Leaf,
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

  // Item menu state
  const [openMenu, setOpenMenu] = useState<number | null>(null);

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
    if (item.sizePrices) {
      setSizeSelector(item);
      return;
    }
    addToCart(item, 1);
    toast.success(`${item.name} adicionado!`, { duration: 1000 });
  };

  const handleAddWithSize = (item: typeof items[0], size: "P" | "M" | "G") => {
    const price = item.sizePrices![size];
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
    setOpenMenu(null);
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

  const categories = [
    { id: "Todos", label: "Todos", icon: Package, count: items.length },
    { id: "Plantas", label: "Plantas", icon: Sprout, count: items.filter(i => i.category !== "Serviços").length },
    { id: "Serviços", label: "Serviços", icon: Wrench, count: items.filter(i => i.category === "Serviços").length },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header - Compacto no mobile */}
        <header className="flex items-center justify-between pb-2 sm:pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
              Catálogo
            </h1>
          </div>
          <Button
            onClick={() => setShowAddItem(true)}
            className="h-9 sm:h-10 px-3 sm:px-4 bg-emerald-500 hover:bg-emerald-600 text-sm"
          >
            <Plus size={16} className="sm:mr-2" />
            <span className="hidden sm:inline">Novo Item</span>
          </Button>
        </header>

        {/* Search & Filters */}
        <div className="sticky top-14 z-10 bg-neutral-50 -mx-4 px-4 pt-1 pb-3 space-y-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
            <Input
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-9 h-10 sm:h-11 rounded-lg sm:rounded-xl bg-white border-neutral-200 text-sm sm:text-base"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-neutral-100 rounded-full transition-colors"
              >
                <X size={16} className="text-neutral-400" />
              </button>
            )}
          </div>

          {/* Category Pills - Mais compacto */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as typeof selectedCategory)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                  selectedCategory === cat.id
                    ? "bg-emerald-500 text-white"
                    : "bg-white text-neutral-600 border border-neutral-200"
                )}
              >
                <cat.icon size={14} />
                {cat.label}
                <span className={cn(
                  "text-[10px] sm:text-xs px-1 rounded-full min-w-[18px] text-center",
                  selectedCategory === cat.id
                    ? "bg-white/20"
                    : "bg-neutral-100"
                )}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Items Grid */}
        <div className="pb-28 mt-1">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-neutral-200/80">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <Leaf className="w-7 h-7 text-emerald-500" />
              </div>
              <p className="text-base font-semibold text-neutral-900 mb-1">Nenhum item</p>
              <p className="text-sm text-neutral-500 mb-4">Adicione itens ao catálogo</p>
              <Button
                onClick={() => setShowAddItem(true)}
                size="sm"
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Plus size={16} className="mr-1" />
                Adicionar
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
              {filteredItems.map((item) => {
                const inCart = getCartItemQuantity(item.id);
                const price = getPrice(item.id);

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "group relative bg-white rounded-xl sm:rounded-2xl overflow-hidden transition-all",
                      inCart > 0
                        ? "ring-2 ring-emerald-500"
                        : "border border-neutral-200/80"
                    )}
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-neutral-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl">
                          {item.image}
                        </div>
                      )}

                      {/* Menu Button - Menor no mobile */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenu(openMenu === item.id ? null : item.id);
                        }}
                        className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center"
                      >
                        <MoreVertical size={14} className="text-neutral-600" />
                      </button>

                      {/* Dropdown Menu */}
                      {openMenu === item.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setOpenMenu(null)}
                          />
                          <div className="absolute right-1 sm:right-2 top-9 sm:top-11 z-20 w-28 sm:w-32 bg-white rounded-lg shadow-xl border border-neutral-200 py-0.5 animate-in fade-in zoom-in-95 duration-150">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs sm:text-sm text-neutral-700 hover:bg-neutral-50"
                            >
                              <Pencil size={12} />
                              Editar
                            </button>
                            <button
                              onClick={() => {
                                setDeleteConfirm({ id: item.id, name: item.name });
                                setOpenMenu(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs sm:text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={12} />
                              Excluir
                            </button>
                          </div>
                        </>
                      )}

                      {/* Cart Badge */}
                      {inCart > 0 && (
                        <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 w-6 h-6 sm:w-7 sm:h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold shadow">
                          {inCart}
                        </div>
                      )}
                    </div>

                    {/* Content - Mais compacto no mobile */}
                    <div className="p-2 sm:p-3">
                      <h3 className="font-medium text-xs sm:text-sm text-neutral-900 truncate mb-0.5 sm:mb-1">
                        {item.name}
                      </h3>

                      <div className="flex items-center justify-between gap-1">
                        <div className="min-w-0">
                          <p className="text-sm sm:text-base font-bold text-emerald-600 truncate">
                            {formatCurrency(item.sizePrices?.P ?? price)}
                          </p>
                          {item.unit && (
                            <p className="text-[10px] sm:text-xs text-neutral-400">/{item.unit}</p>
                          )}
                        </div>

                        {/* Add/Remove Button - Menor no mobile */}
                        {inCart > 0 ? (
                          <div className="flex items-center bg-emerald-500 rounded-md sm:rounded-lg">
                            <button
                              onClick={() => updateCartQuantity(item.id, inCart - 1)}
                              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-5 sm:w-6 text-center text-white font-bold text-xs sm:text-sm">{inCart}</span>
                            <button
                              onClick={() => updateCartQuantity(item.id, inCart + 1)}
                              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddToCart(item)}
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-500 active:bg-emerald-600 text-white flex items-center justify-center flex-shrink-0"
                          >
                            <Plus size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Button - Otimizado para mobile */}
      {cart.length > 0 && (
        <div className="fixed bottom-16 sm:bottom-20 left-0 right-0 px-3 sm:px-4 z-20">
          <div className="max-w-lg mx-auto">
            <button
              onClick={() => setShowCart(true)}
              className="w-full h-12 sm:h-14 bg-emerald-500 text-white rounded-xl sm:rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center justify-between px-4 sm:px-5 active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative">
                  <ShoppingBag size={20} />
                  <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-white text-emerald-600 text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center">
                    {totalCartItems}
                  </span>
                </div>
                <span className="font-medium text-sm sm:text-base">Ver orçamento</span>
              </div>
              <span className="font-bold text-base sm:text-lg">{formatCurrency(getCartTotal())}</span>
            </button>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/70" onClick={() => setShowCart(false)}>
          <div
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-4 pb-3">
              <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-4" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl">Seu Orçamento</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={`${item.catalogId}-${item.size || ''}`} className="flex items-center gap-3 bg-neutral-50 rounded-xl p-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                    ) : (
                      <span className="text-2xl w-12 h-12 flex items-center justify-center">{item.image}</span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {item.name}
                        {item.size && <span className="ml-1.5 text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">{item.size}</span>}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.quantity}{item.unit ? item.unit : 'x'} {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="font-bold text-sm">{formatCurrency(item.price * item.quantity)}</p>
                    <button
                      onClick={() => removeFromCart(item.catalogId)}
                      className="w-8 h-8 rounded-lg hover:bg-red-50 text-neutral-400 hover:text-red-500 flex items-center justify-center transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-100 p-4 space-y-3 bg-white">
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Total</span>
                <span className="text-2xl font-bold text-emerald-600">{formatCurrency(getCartTotal())}</span>
              </div>
              <Button
                onClick={() => {
                  // Passar os itens do carrinho para a nova proposta
                  const cartItems = cart.map(cartItem => {
                    const catalogItem = items.find(i => i.id === cartItem.id);
                    return {
                      id: Date.now() + cartItem.id,
                      name: catalogItem?.name || "",
                      description: "",
                      quantity: cartItem.quantity,
                      unitPrice: cartItem.price,
                      imageUrl: catalogItem?.imageUrl,
                      photos: [],
                    };
                  });
                  setShowCart(false);
                  clearCart();
                  navigate("/propostas/nova", { state: { items: cartItems } });
                }}
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-base font-semibold"
              >
                Criar Orçamento
              </Button>
              <button
                onClick={() => {
                  clearCart();
                  setShowCart(false);
                  toast.success("Carrinho limpo");
                }}
                className="w-full text-sm text-neutral-500 hover:text-red-500 transition-colors py-2"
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
            className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-5 pb-3 sm:pt-5">
              <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl">Novo Item</h2>
                <button
                  onClick={() => setShowAddItem(false)}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6 space-y-4">
              {/* Category */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setNewItem({ ...newItem, category: "Plantas" })}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center",
                    newItem.category === "Plantas"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 hover:border-neutral-300"
                  )}
                >
                  <Sprout size={28} className={cn("mx-auto mb-2", newItem.category === "Plantas" ? "text-emerald-600" : "text-neutral-400")} />
                  <span className="font-medium">Planta</span>
                </button>
                <button
                  onClick={() => setNewItem({ ...newItem, category: "Serviços" })}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center",
                    newItem.category === "Serviços"
                      ? "border-blue-500 bg-blue-50"
                      : "border-neutral-200 hover:border-neutral-300"
                  )}
                >
                  <Wrench size={28} className={cn("mx-auto mb-2", newItem.category === "Serviços" ? "text-blue-600" : "text-neutral-400")} />
                  <span className="font-medium">Serviço</span>
                </button>
              </div>

              {/* Name */}
              <Input
                placeholder={newItem.category === "Plantas" ? "Nome da planta..." : "Nome do serviço..."}
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="h-12 rounded-xl text-base"
              />

              {/* Price */}
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 font-medium">R$</span>
                <Input
                  type="number"
                  placeholder="0,00"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                  className="h-12 pl-12 rounded-xl font-semibold text-base"
                />
              </div>

              {/* Image Upload */}
              <div>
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
                  <div className="flex items-center gap-4 p-3 bg-neutral-50 rounded-xl">
                    <img
                      src={newItem.imageUrl}
                      alt="Preview"
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">Imagem enviada</p>
                      <button
                        onClick={() => setNewItem({ ...newItem, imageUrl: "" })}
                        className="text-sm text-red-500 hover:underline mt-1"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all"
                  >
                    {isUploading ? (
                      <Loader2 className="w-7 h-7 animate-spin text-emerald-500" />
                    ) : (
                      <>
                        <Upload className="w-7 h-7 text-neutral-400" />
                        <span className="text-sm text-neutral-500">Enviar foto (opcional)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <Button
                onClick={handleAddCustomItem}
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-base font-semibold"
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
            className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-5 pb-3 sm:pt-5">
              <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl">Editar Item</h2>
                <button
                  onClick={() => { setShowEditItem(false); setEditItem(null); }}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6 space-y-4">
              {/* Name */}
              <Input
                placeholder="Nome do item..."
                value={editItem.name}
                onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                className="h-12 rounded-xl text-base"
              />

              {/* Price */}
              {editItem.hasSizes ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-neutral-600">Preços por tamanho</p>
                  <div className="grid grid-cols-3 gap-3">
                    {(["P", "M", "G"] as const).map((size) => (
                      <div key={size}>
                        <label className="text-xs text-neutral-500 mb-1 block text-center font-medium">{size}</label>
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-500">R$</span>
                          <Input
                            type="number"
                            placeholder="0"
                            value={editItem[`price${size}` as keyof typeof editItem] as string}
                            onChange={(e) => setEditItem({ ...editItem, [`price${size}`]: e.target.value })}
                            className="h-11 pl-8 rounded-lg font-semibold text-center"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 font-medium">R$</span>
                  <Input
                    type="number"
                    placeholder="0,00"
                    value={editItem.price}
                    onChange={(e) => setEditItem({ ...editItem, price: e.target.value })}
                    className="h-12 pl-12 rounded-xl font-semibold text-base"
                  />
                </div>
              )}

              {/* Image Upload */}
              <div>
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
                  <div className="flex items-center gap-4 p-3 bg-neutral-50 rounded-xl">
                    <img
                      src={editItem.imageUrl}
                      alt="Preview"
                      className="w-20 h-20 rounded-lg object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">Imagem atual</p>
                      <div className="flex gap-3 mt-1">
                        <button
                          onClick={() => editFileInputRef.current?.click()}
                          className="text-sm text-emerald-600 hover:underline"
                        >
                          Trocar
                        </button>
                        <button
                          onClick={() => setEditItem({ ...editItem, imageUrl: "" })}
                          className="text-sm text-red-500 hover:underline"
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
                    className="w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all"
                  >
                    {isUploading ? (
                      <Loader2 className="w-7 h-7 animate-spin text-emerald-500" />
                    ) : (
                      <>
                        <Upload className="w-7 h-7 text-neutral-400" />
                        <span className="text-sm text-neutral-500">Enviar foto (máx. 2MB)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <Button
                onClick={handleSaveEdit}
                className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-base font-semibold"
                disabled={!editItem.name.trim() || (!editItem.hasSizes && !editItem.price)}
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
            className="bg-white rounded-2xl w-full max-w-sm animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="font-bold text-xl mb-2">Excluir Item?</h2>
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
            className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-sm sm:mx-4 animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2 px-5 pb-3 sm:pt-5">
              <div className="w-12 h-1.5 bg-neutral-200 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl">Escolha o Tamanho</h2>
                <button
                  onClick={() => setSizeSelector(null)}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6">
              {/* Item Info */}
              <div className="flex items-center gap-4 mb-5 p-4 bg-neutral-50 rounded-xl">
                {sizeSelector.imageUrl ? (
                  <img src={sizeSelector.imageUrl} alt={sizeSelector.name} className="w-16 h-16 rounded-lg object-cover" />
                ) : (
                  <span className="text-4xl w-16 h-16 flex items-center justify-center">{sizeSelector.image}</span>
                )}
                <div>
                  <p className="font-bold text-lg">{sizeSelector.name}</p>
                  <p className="text-sm text-neutral-500">Selecione o tamanho desejado</p>
                </div>
              </div>

              {/* Size Options */}
              <div className="grid grid-cols-3 gap-3">
                {(["P", "M", "G"] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => handleAddWithSize(sizeSelector, size)}
                    className="flex flex-col items-center p-4 rounded-xl border-2 border-neutral-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all active:scale-95"
                  >
                    <span className="text-2xl font-bold text-emerald-600 mb-1">{size}</span>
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
