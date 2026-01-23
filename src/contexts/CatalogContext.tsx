import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from "react";
import { useAuth } from "./AuthContext";
import { getSupabase } from "@/lib/supabase";

export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  image: string;
  imageUrl?: string;
  defaultPrice: number;
  customPrice?: number;
  unit?: string;
  size?: "P" | "M" | "G";
  sizePrices?: { P: number; M: number; G: number };
}

export interface CartItem {
  catalogId: number;
  name: string;
  image: string;
  imageUrl?: string;
  quantity: number;
  price: number;
  unit?: string;
  size?: "P" | "M" | "G";
}

interface CatalogContextType {
  items: CatalogItem[];
  cart: CartItem[];
  isLoading: boolean;
  updatePrice: (id: number, price: number) => void;
  getPrice: (id: number) => number;
  addToCart: (item: CatalogItem, quantity: number) => void;
  removeFromCart: (catalogId: number) => void;
  updateCartQuantity: (catalogId: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  addItem: (name: string, category: string, price: number, imageUrl?: string) => Promise<CatalogItem>;
  updateItem: (id: number, data: { name?: string; category?: string; price?: number; imageUrl?: string; sizePrices?: { P: number; M: number; G: number } }) => Promise<void>;
  deleteItem: (id: number) => Promise<void>;
  duplicateItem: (id: number) => Promise<CatalogItem | null>;
  restoreDefaults: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

// Catálogo padrão de plantas e serviços
const defaultItems: CatalogItem[] = [
  // === PLANTAS ===
  { id: 1, name: "Bromélia Imperial", category: "Plantas", image: "🌺", imageUrl: "https://www.sitiodamata.com.br/media/catalog/product/cache/80281f1a4d89199560fc0837e49d13da/b/r/bromelia-imperial-alcantarea-imperialis_2nd.webp", defaultPrice: 45, sizePrices: { P: 45, M: 70, G: 120 } },
  { id: 2, name: "Palmeira Fênix", category: "Plantas", image: "🌴", imageUrl: "https://floriculturaterra.com.br/wp-content/uploads/2024/08/PALMEIRA-FENIX-DUPLA-110-L.webp", defaultPrice: 150, sizePrices: { P: 150, M: 230, G: 400 } },
  { id: 3, name: "Palmeira Rabo de Raposa", category: "Plantas", image: "🌴", imageUrl: "https://mondiniplantas.cdn.magazord.com.br/img/2025/09/produto/7557/pe-de-palmeira-rabo-de-raposa.jpg?ims=800x800", defaultPrice: 350, sizePrices: { P: 350, M: 540, G: 950 } },
  { id: 4, name: "Buxinho", category: "Plantas", image: "🌳", imageUrl: "https://images.tcdn.com.br/img/img_prod/1409483/buxinho_bola_buxus_sempervirens_1_20250712211512_1a53c696901a.jpeg", defaultPrice: 25, sizePrices: { P: 25, M: 40, G: 70 } },
  { id: 5, name: "Maranta Charuto", category: "Plantas", image: "🌿", imageUrl: "https://cdn.awsli.com.br/800x800/2772/2772039/produto/371571440/maranta-charuto-q5zrvzrz7f.webp", defaultPrice: 70, sizePrices: { P: 70, M: 110, G: 190 } },
  { id: 6, name: "Agapanto", category: "Plantas", image: "💜", imageUrl: "https://www.viveirozimmer.com.br/public/produtos/grande/1571427806126e8.jpg", defaultPrice: 15, sizePrices: { P: 15, M: 25, G: 40 } },
  { id: 7, name: "Aspargo Pendente", category: "Plantas", image: "🌿", imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCgFwKa3qsCl7Q6NSgtlpQ5-UheI4NISVb-A&s", defaultPrice: 25, sizePrices: { P: 25, M: 40, G: 70 } },
  { id: 8, name: "Guaimbê", category: "Plantas", image: "🌿", imageUrl: "https://www.picturethisai.com/image-handle/website_cmsname/image/1080/153432187658567683.jpeg?x-oss-process=image/format,webp/resize,s_300&v=1.0", defaultPrice: 45, sizePrices: { P: 45, M: 70, G: 120 } },
  { id: 9, name: "Filodendro Ondulado", category: "Plantas", image: "🌿", imageUrl: "https://www.cloi.com.br/cdn/shop/files/IMG-7853.jpg?v=1727722436", defaultPrice: 45, sizePrices: { P: 45, M: 70, G: 120 } },
  { id: 10, name: "Xanadu", category: "Plantas", image: "🌿", imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQM4ZPen_9Ic539LD0j2NAlhl8tjO9yP-6JXw&s", defaultPrice: 45, sizePrices: { P: 45, M: 70, G: 120 } },

  // === SERVIÇOS ===
  { id: 100, name: "Mão de Obra", category: "Serviços", image: "👷", imageUrl: "https://seguranca.grupohservice.com.br/seguranca/imagens/servico-de-paisagismo-jardim.jpg", defaultPrice: 800 },
  { id: 101, name: "Frete", category: "Serviços", image: "🚚", imageUrl: "https://comprovei.com/wp-content/uploads/2023/02/frete-valor.jpg", defaultPrice: 250 },
  { id: 102, name: "Divisor de Solo", category: "Serviços", image: "🧱", imageUrl: "https://floriculturafilippi.com.br/wp-content/uploads/2023/06/divisor-de-solo-jardinagem-filippi-joinville-sc-brasil-2-3.webp", defaultPrice: 50, unit: "m" },
  { id: 103, name: "Composto Orgânico", category: "Serviços", image: "🌱", imageUrl: "https://www.jornaldocentro.pt/wp-content/uploads/2024/08/19112115185606f2c87ad7fe428bcb1a77c8d512b23027cd7abb.jpg", defaultPrice: 25, unit: "kg" },
  { id: 104, name: "Pedrisco", category: "Serviços", image: "🪨", imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF4-iAqSnK-KQn2FVX8kPDARt_ZHEZjW_T7w&s", defaultPrice: 25, unit: "20kg" },
];

// Interface para dados do banco
interface DbCatalogItem {
  id: string;
  user_id: string;
  item_id: number;
  name: string;
  category: string;
  image: string;
  image_url: string | null;
  default_price: number;
  size_prices: { P: number; M: number; G: number } | null;
  unit: string | null;
  is_custom: boolean;
  is_hidden: boolean;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [dbItems, setDbItems] = useState<DbCatalogItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar itens do Supabase
  const loadCatalogFromDb = useCallback(async () => {
    if (!user?.id) {
      setDbItems([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await getSupabase()
        .from("catalog_items")
        .select("*")
        .eq("user_id", user.id);

      if (error) {
        console.error("Erro ao carregar catálogo:", error);
        return;
      }

      setDbItems(data || []);
    } catch (error) {
      console.error("Erro ao carregar catálogo:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Carregar quando usuário mudar
  useEffect(() => {
    setIsLoading(true);
    loadCatalogFromDb();
  }, [loadCatalogFromDb]);

  // Montar lista de itens combinando padrão + banco (memoized)
  const items: CatalogItem[] = useMemo(() => {
    // Itens ocultos pelo usuário
    const hiddenIds = dbItems.filter(item => item.is_hidden).map(item => item.item_id);

    // Itens customizados (modificações de itens padrão)
    const customizations = dbItems.filter(item => !item.is_custom && !item.is_hidden);

    // Itens criados pelo usuário
    const userItems = dbItems.filter(item => item.is_custom && !item.is_hidden);

    // Itens padrão (excluindo ocultos, aplicando customizações)
    const defaultWithCustom = defaultItems
      .filter(item => !hiddenIds.includes(item.id))
      .map(item => {
        const custom = customizations.find(c => c.item_id === item.id);
        if (custom) {
          return {
            ...item,
            name: custom.name,
            category: custom.category,
            imageUrl: custom.image_url || item.imageUrl,
            defaultPrice: Number(custom.default_price),
            customPrice: Number(custom.default_price),
            sizePrices: custom.size_prices || item.sizePrices,
            unit: custom.unit || item.unit,
          };
        }
        return item;
      });

    // Itens criados pelo usuário
    const userCatalogItems: CatalogItem[] = userItems.map(item => ({
      id: item.item_id,
      name: item.name,
      category: item.category,
      image: item.image,
      imageUrl: item.image_url || undefined,
      defaultPrice: Number(item.default_price),
      sizePrices: item.size_prices || undefined,
      unit: item.unit || undefined,
    }));

    return [...defaultWithCustom, ...userCatalogItems].sort((a, b) => a.name.localeCompare(b.name));
  }, [dbItems]);

  const getPrice = (id: number): number => {
    const item = items.find(i => i.id === id);
    return item?.customPrice ?? item?.defaultPrice ?? 0;
  };

  const updatePrice = (id: number, price: number) => {
    // Atualiza localmente para UI imediata
    const item = items.find(i => i.id === id);
    if (item) {
      item.customPrice = price;
    }
  };

  const addToCart = (item: CatalogItem, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.catalogId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.catalogId === item.id ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [
        ...prev,
        {
          catalogId: item.id,
          name: item.name,
          image: item.image,
          imageUrl: item.imageUrl,
          quantity,
          price: getPrice(item.id),
          unit: item.unit,
          size: item.size,
        },
      ];
    });
  };

  const removeFromCart = (catalogId: number) => {
    setCart((prev) => prev.filter((c) => c.catalogId !== catalogId));
  };

  const updateCartQuantity = (catalogId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(catalogId);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.catalogId === catalogId ? { ...c, quantity } : c))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  // Adicionar novo item (salva no Supabase)
  const addItem = async (name: string, category: string, price: number, imageUrl?: string): Promise<CatalogItem> => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const newItemId = Date.now();
    const newItem: CatalogItem = {
      id: newItemId,
      name,
      category,
      image: category === "Serviços" ? "🔧" : "🌿",
      imageUrl,
      defaultPrice: price,
    };

    const { error } = await getSupabase()
      .from("catalog_items")
      .insert({
        user_id: user.id,
        item_id: newItemId,
        name,
        category,
        image: newItem.image,
        image_url: imageUrl || null,
        default_price: price,
        is_custom: true,
        is_hidden: false,
      });

    if (error) {
      console.error("Erro ao adicionar item:", error);
      throw error;
    }

    await loadCatalogFromDb();
    return newItem;
  };

  // Atualizar item (salva no Supabase)
  const updateItem = async (id: number, data: { name?: string; category?: string; price?: number; imageUrl?: string; sizePrices?: { P: number; M: number; G: number } }) => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const isDefaultItem = defaultItems.some(item => item.id === id);
    const existingDbItem = dbItems.find(item => item.item_id === id);

    if (existingDbItem) {
      // Atualizar item existente no banco
      const { error } = await getSupabase()
        .from("catalog_items")
        .update({
          name: data.name ?? existingDbItem.name,
          category: data.category ?? existingDbItem.category,
          image_url: data.imageUrl !== undefined ? data.imageUrl : existingDbItem.image_url,
          default_price: data.price ?? existingDbItem.default_price,
          size_prices: data.sizePrices ?? existingDbItem.size_prices,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .eq("item_id", id);

      if (error) {
        console.error("Erro ao atualizar item:", error);
        throw error;
      }
    } else if (isDefaultItem) {
      // Criar customização de item padrão
      const defaultItem = defaultItems.find(item => item.id === id)!;
      const { error } = await getSupabase()
        .from("catalog_items")
        .insert({
          user_id: user.id,
          item_id: id,
          name: data.name ?? defaultItem.name,
          category: data.category ?? defaultItem.category,
          image: defaultItem.image,
          image_url: data.imageUrl ?? defaultItem.imageUrl ?? null,
          default_price: data.price ?? defaultItem.defaultPrice,
          size_prices: data.sizePrices ?? defaultItem.sizePrices ?? null,
          unit: defaultItem.unit ?? null,
          is_custom: false, // É customização de item padrão
          is_hidden: false,
        });

      if (error) {
        console.error("Erro ao criar customização:", error);
        throw error;
      }
    }

    await loadCatalogFromDb();
  };

  // Deletar item (salva no Supabase)
  const deleteItem = async (id: number) => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const isDefaultItem = defaultItems.some(item => item.id === id);
    const existingDbItem = dbItems.find(item => item.item_id === id);

    if (isDefaultItem) {
      // Para itens padrão, marcar como oculto
      if (existingDbItem) {
        await getSupabase()
          .from("catalog_items")
          .update({ is_hidden: true, updated_at: new Date().toISOString() })
          .eq("user_id", user.id)
          .eq("item_id", id);
      } else {
        // Criar registro para marcar como oculto
        const defaultItem = defaultItems.find(item => item.id === id)!;
        await getSupabase()
          .from("catalog_items")
          .insert({
            user_id: user.id,
            item_id: id,
            name: defaultItem.name,
            category: defaultItem.category,
            image: defaultItem.image,
            image_url: defaultItem.imageUrl ?? null,
            default_price: defaultItem.defaultPrice,
            is_custom: false,
            is_hidden: true,
          });
      }
    } else {
      // Para itens customizados, deletar do banco
      await getSupabase()
        .from("catalog_items")
        .delete()
        .eq("user_id", user.id)
        .eq("item_id", id);
    }

    // Remover do carrinho se presente
    setCart((prev) => prev.filter((item) => item.catalogId !== id));
    await loadCatalogFromDb();
  };

  // Duplicar item
  const duplicateItem = async (id: number): Promise<CatalogItem | null> => {
    const item = items.find(i => i.id === id);
    if (!item) return null;

    const price = getPrice(id);
    const newItem = await addItem(
      `${item.name} (cópia)`,
      item.category,
      price,
      item.imageUrl
    );
    return newItem;
  };

  // Restaurar itens padrão ocultos
  const restoreDefaults = async () => {
    if (!user?.id) return;

    await getSupabase()
      .from("catalog_items")
      .update({ is_hidden: false, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("is_hidden", true);

    await loadCatalogFromDb();
  };

  // Função para recarregar catálogo manualmente
  const refreshCatalog = async () => {
    await loadCatalogFromDb();
  };

  return (
    <CatalogContext.Provider
      value={{
        items,
        cart,
        isLoading,
        updatePrice,
        getPrice,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartTotal,
        addItem,
        updateItem,
        deleteItem,
        duplicateItem,
        restoreDefaults,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (context === undefined) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return context;
}
