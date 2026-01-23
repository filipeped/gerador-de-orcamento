import { useState, useRef, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useCatalog } from "@/contexts/CatalogContext";
import {
  Search,
  Plus,
  X,
  Trash2,
  Pencil,
  Copy,
  AlertTriangle,
  Upload,
  Loader2,
  Sprout,
  Wrench,
  Package,
  Leaf,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { uploadImage } from "@/lib/storage";

export default function Catalogo() {
  const { items, updatePrice, getPrice, addItem, updateItem, deleteItem, duplicateItem } = useCatalog();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | "Plantas" | "Serviços">("Todos");

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  const [editingPrice, setEditingPrice] = useState<number | null>(null);
  const [tempPrice, setTempPrice] = useState("");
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

  // Filter and sort items alphabetically (memoized with debounced search)
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(debouncedSearch.toLowerCase());
        const isService = item.category === "Serviços";
        const matchesCategory =
          selectedCategory === "Todos" ||
          (selectedCategory === "Serviços" && isService) ||
          (selectedCategory === "Plantas" && !isService);
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [items, debouncedSearch, selectedCategory]);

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

  const handleImageUpload = async (file: File, isEdit: boolean = false) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem válida");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 5MB");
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

  const handleDuplicate = async (item: typeof items[0]) => {
    const newItem = await duplicateItem(item.id);
    if (newItem) {
      toast.success(`"${item.name}" duplicado!`);
    }
  };

  // Categories with counts (memoized)
  const categories = useMemo(() => [
    { id: "Todos", label: "Todos", icon: Package, count: items.length },
    { id: "Plantas", label: "Plantas", icon: Sprout, count: items.filter(i => i.category !== "Serviços").length },
    { id: "Serviços", label: "Serviços", icon: Wrench, count: items.filter(i => i.category === "Serviços").length },
  ], [items]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header - Compacto no mobile */}
        <header className="flex items-center justify-between pb-2 sm:pb-4">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900">
            Meus Itens
          </h1>
          <Button
            onClick={() => setShowAddItem(true)}
            size="sm"
            className="gap-1.5"
            data-tour="adicionar-item"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Novo Item</span>
          </Button>
        </header>

        {/* Search & Filters */}
        <div data-tour="filtros-itens" className="sticky top-14 z-10 bg-neutral-50 -mx-4 px-4 pt-1 pb-3 space-y-2">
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
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap touch-feedback btn-press",
                  selectedCategory === cat.id
                    ? "bg-primary text-white"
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
              <div className="w-14 h-14 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-3">
                <Leaf className="w-7 h-7 text-primary" />
              </div>
              <p className="text-base font-semibold text-neutral-900 mb-1">Nenhum item</p>
              <p className="text-sm text-neutral-500 mb-4">Adicione itens ao catálogo</p>
              <Button
                onClick={() => setShowAddItem(true)}
                size="sm"
                className=""
              >
                <Plus size={16} className="mr-1" />
                Adicionar
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
              {filteredItems.map((item, index) => {
                const price = getPrice(item.id);

                return (
                  <div
                    key={item.id}
                    data-tour={index === 0 ? "primeiro-item" : undefined}
                    className="group relative bg-white rounded-xl sm:rounded-2xl overflow-hidden transition-all border border-neutral-200/80 touch-feedback animate-card-in"
                    style={{ animationDelay: `${Math.min(index * 0.03, 0.3)}s` }}
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-neutral-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl">
                          {item.image}
                        </div>
                      )}

                      {/* Action Buttons - Sempre visível no mobile */}
                      <div className="absolute top-1.5 right-1.5 flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(item);
                          }}
                          className="w-7 h-7 sm:w-6 sm:h-6 rounded-full bg-white/90 shadow-sm flex items-center justify-center hover:bg-white active:scale-95 transition-all sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Pencil size={14} className="text-neutral-600 sm:w-3 sm:h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicate(item);
                          }}
                          className="w-7 h-7 sm:w-6 sm:h-6 rounded-full bg-white/90 shadow-sm flex items-center justify-center hover:bg-emerald-50 active:scale-95 transition-all sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Copy size={14} className="text-emerald-600 sm:w-3 sm:h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirm({ id: item.id, name: item.name });
                          }}
                          className="w-7 h-7 sm:w-6 sm:h-6 rounded-full bg-white/90 shadow-sm flex items-center justify-center hover:bg-red-50 active:scale-95 transition-all sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <Trash2 size={14} className="text-red-500 sm:w-3 sm:h-3" />
                        </button>
                      </div>

                    </div>

                    {/* Content - Mais compacto no mobile */}
                    <div className="p-2 sm:p-3">
                      <h3 className="font-medium text-xs sm:text-sm text-neutral-900 truncate mb-0.5 sm:mb-1">
                        {item.name}
                      </h3>

                      {/* Edição inline do preço */}
                      {editingPrice === item.id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-neutral-400">R$</span>
                          <input
                            type="number"
                            value={tempPrice}
                            onChange={(e) => setTempPrice(e.target.value)}
                            onBlur={() => handleSavePrice(item.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSavePrice(item.id);
                              if (e.key === "Escape") setEditingPrice(null);
                            }}
                            className="w-16 text-sm font-bold text-primary bg-primary/10 rounded px-1 py-0.5 border-0 outline-none focus:ring-1 focus:ring-primary"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingPrice(item.id);
                            setTempPrice((item.sizePrices?.P ?? price).toString());
                          }}
                          className="text-sm sm:text-base font-bold text-primary truncate hover:bg-primary/10 rounded px-1 -ml-1 transition-colors"
                        >
                          {formatCurrency(item.sizePrices?.P ?? price)}
                        </button>
                      )}
                      {item.unit && (
                        <p className="text-[10px] sm:text-xs text-neutral-400">/{item.unit}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>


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
                  type="button"
                  onClick={() => setShowAddItem(false)}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors touch-manipulation"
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
                      ? "border-primary bg-primary/5"
                      : "border-neutral-200 hover:border-neutral-300"
                  )}
                >
                  <Sprout size={28} className={cn("mx-auto mb-2", newItem.category === "Plantas" ? "text-primary" : "text-neutral-400")} />
                  <span className="font-medium">Planta</span>
                </button>
                <button
                  onClick={() => setNewItem({ ...newItem, category: "Serviços" })}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all text-center",
                    newItem.category === "Serviços"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-neutral-200 hover:border-neutral-300"
                  )}
                >
                  <Wrench size={28} className={cn("mx-auto mb-2", newItem.category === "Serviços" ? "text-emerald-600" : "text-neutral-400")} />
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
                    className="w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5/50 transition-all"
                  >
                    {isUploading ? (
                      <Loader2 className="w-7 h-7 animate-spin text-primary" />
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
                type="button"
                onClick={handleAddCustomItem}
                className="w-full h-12 text-base font-semibold touch-manipulation"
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
                  type="button"
                  onClick={() => { setShowEditItem(false); setEditItem(null); }}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors touch-manipulation"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6 space-y-5">
              {/* Nome */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-700">Nome</label>
                <Input
                  placeholder="Nome do item..."
                  value={editItem.name}
                  onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                  className="h-12 rounded-xl text-base"
                />
              </div>

              <hr className="border-neutral-200" />

              {/* Preço */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-700">Preço</label>
                {editItem.hasSizes ? (
                  <div className="space-y-2">
                    <p className="text-xs text-neutral-500">Preços por tamanho</p>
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
              </div>

              <hr className="border-neutral-200" />

              {/* Imagem */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-700">Imagem</label>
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
                          type="button"
                          onClick={() => editFileInputRef.current?.click()}
                          className="text-sm text-primary hover:underline touch-manipulation"
                        >
                          Trocar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditItem({ ...editItem, imageUrl: "" })}
                          className="text-sm text-red-500 hover:underline touch-manipulation"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5/50 transition-all touch-manipulation"
                  >
                    {isUploading ? (
                      <Loader2 className="w-7 h-7 animate-spin text-primary" />
                    ) : (
                      <>
                        <Upload className="w-7 h-7 text-neutral-400" />
                        <span className="text-sm text-neutral-500">Enviar foto (máx. 2MB)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <hr className="border-neutral-200" />

              <Button
                type="button"
                onClick={handleSaveEdit}
                className="w-full h-12 text-base font-semibold touch-manipulation"
                disabled={!editItem.name.trim() || (!editItem.hasSizes && !editItem.price) || isUploading}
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

    </DashboardLayout>
  );
}
