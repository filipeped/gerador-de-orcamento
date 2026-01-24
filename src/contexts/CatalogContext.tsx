import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from "react";
import { useAuth } from "./AuthContext";
import { getSupabase } from "@/lib/supabase";

export interface CatalogItem {
  id: number | string;
  name: string;
  category: string;
  image: string;
  imageUrl?: string;
  defaultPrice: number;
  customPrice?: number;
  unit?: string;
  size?: "P" | "M" | "G";
  sizePrices?: { P: number; M: number; G: number };
  nomeCientifico?: string;
  descricao?: string;
  todasImagens?: string[];
  categorias?: string;
}

export interface CartItem {
  catalogId: number | string;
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
  updatePrice: (id: number | string, price: number) => void;
  getPrice: (id: number | string) => number;
  addToCart: (item: CatalogItem, quantity: number) => void;
  removeFromCart: (catalogId: number | string) => void;
  updateCartQuantity: (catalogId: number | string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  addItem: (name: string, category: string, price: number, imageUrl?: string, unit?: string) => Promise<CatalogItem>;
  updateItem: (id: number | string, data: { name?: string; category?: string; price?: number; imageUrl?: string; unit?: string; sizePrices?: { P: number; M: number; G: number } }) => Promise<void>;
  deleteItem: (id: number | string) => Promise<void>;
  duplicateItem: (id: number | string) => Promise<CatalogItem | null>;
  restoreDefaults: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

// Serviços básicos fixos
const defaultServices: CatalogItem[] = [
  { id: 100, name: "Mão de Obra", category: "Serviços", image: "👷", imageUrl: "https://globalserviceseg.com.br/wp-content/uploads/2021/11/jardinagem.png", defaultPrice: 250, unit: "diária" },
  { id: 101, name: "Frete", category: "Serviços", image: "🚚", imageUrl: "https://comprovei.com/wp-content/uploads/2023/02/frete-valor.jpg", defaultPrice: 150 },
  { id: 102, name: "Composto Orgânico", category: "Serviços", image: "🌿", imageUrl: "https://fertipell.com.br/assets/site/img/produtos/composto-organico.jpg", defaultPrice: 25, unit: "kg" },
  { id: 103, name: "Divisor de Solo", category: "Serviços", image: "🧱", imageUrl: "https://http2.mlstatic.com/D_948662-MLB91915100453_092025-O.jpg", defaultPrice: 45, unit: "metro" },
];

// Interface para plantas do Supabase
interface DbPlanta {
  id: string;
  nome_popular: string;
  nome_cientifico: string | null;
  descricao: string | null;
  imagem_principal: string | null;
  todas_imagens: string | null;
  categorias: string | null;
  preco: number | null;
  unidade: string | null;
}

// Interface para dados do banco
interface DbCatalogItem {
  id: string;
  user_id: string;
  item_id: number | string;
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
  const [plantas, setPlantas] = useState<CatalogItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar plantas da tabela `plantas` do Supabase
  const loadPlantasFromDb = useCallback(async () => {
    try {
      const { data, error } = await getSupabase()
        .from("plantas")
        .select("id, nome_popular, nome_cientifico, descricao, imagem_principal, todas_imagens, categorias, preco, unidade");

      if (error) {
        console.error("Erro ao carregar plantas:", error);
        return;
      }

      // Mapear para CatalogItem
      const plantasMapeadas: CatalogItem[] = (data || []).map((planta: DbPlanta) => {
        // Parse todas_imagens (pode ser string JSON ou array)
        let todasImagens: string[] = [];
        if (planta.todas_imagens) {
          try {
            todasImagens = typeof planta.todas_imagens === 'string'
              ? JSON.parse(planta.todas_imagens)
              : planta.todas_imagens;
          } catch {
            todasImagens = [];
          }
        }

        return {
          id: planta.id,
          name: planta.nome_popular,
          category: "Plantas",
          image: "🌿",
          imageUrl: planta.imagem_principal || undefined,
          defaultPrice: planta.preco || 0,
          unit: planta.unidade || undefined,
          nomeCientifico: planta.nome_cientifico || undefined,
          descricao: planta.descricao || undefined,
          todasImagens: todasImagens.length > 0 ? todasImagens : undefined,
          categorias: planta.categorias || undefined,
        };
      });

      setPlantas(plantasMapeadas);
    } catch (error) {
      console.error("Erro ao carregar plantas:", error);
    }
  }, []);

  // Carregar itens customizados do usuário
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

  // Carregar plantas (tabela global)
  useEffect(() => {
    loadPlantasFromDb();
  }, [loadPlantasFromDb]);

  // Carregar customizações do usuário
  useEffect(() => {
    setIsLoading(true);
    loadCatalogFromDb();
  }, [loadCatalogFromDb]);

  // Montar lista de itens combinando: plantas (Supabase) + serviços (fixos) + customizações do usuário
  const items: CatalogItem[] = useMemo(() => {
    // Itens ocultos pelo usuário
    const hiddenIds = dbItems.filter(item => item.is_hidden).map(item => item.item_id);

    // Itens customizados (modificações de itens padrão/plantas)
    const customizations = dbItems.filter(item => !item.is_custom && !item.is_hidden);

    // Itens criados manualmente pelo usuário
    const userItems = dbItems.filter(item => item.is_custom && !item.is_hidden);

    // Plantas do Supabase (aplicando customizações do usuário)
    const plantasWithCustom = plantas
      .filter(planta => !hiddenIds.includes(planta.id as number))
      .map(planta => {
        const custom = customizations.find(c => c.item_id === planta.id);
        if (custom) {
          return {
            ...planta,
            name: custom.name,
            imageUrl: custom.image_url || planta.imageUrl,
            defaultPrice: Number(custom.default_price),
            customPrice: Number(custom.default_price),
          };
        }
        return planta;
      });

    // Serviços fixos (aplicando customizações do usuário)
    const servicesWithCustom = defaultServices
      .filter(item => !hiddenIds.includes(item.id as number))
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

    // Itens criados manualmente pelo usuário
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

    return [...plantasWithCustom, ...servicesWithCustom, ...userCatalogItems].sort((a, b) => a.name.localeCompare(b.name));
  }, [dbItems, plantas]);

  const getPrice = (id: number | string): number => {
    const item = items.find(i => String(i.id) === String(id));
    return item?.customPrice ?? item?.defaultPrice ?? 0;
  };

  const updatePrice = (id: number | string, price: number) => {
    // Atualiza localmente para UI imediata
    const item = items.find(i => String(i.id) === String(id));
    if (item) {
      item.customPrice = price;
    }
  };

  const addToCart = (item: CatalogItem, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => String(c.catalogId) === String(item.id));
      if (existing) {
        return prev.map((c) =>
          String(c.catalogId) === String(item.id) ? { ...c, quantity: c.quantity + quantity } : c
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

  const removeFromCart = (catalogId: number | string) => {
    setCart((prev) => prev.filter((c) => String(c.catalogId) !== String(catalogId)));
  };

  const updateCartQuantity = (catalogId: number | string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(catalogId);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (String(c.catalogId) === String(catalogId) ? { ...c, quantity } : c))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  // Adicionar novo item (salva no Supabase)
  const addItem = async (name: string, category: string, price: number, imageUrl?: string, unit?: string): Promise<CatalogItem> => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const newItemId = Date.now();
    const newItem: CatalogItem = {
      id: newItemId,
      name,
      category,
      image: category === "Serviços" ? "🔧" : "🌿",
      imageUrl,
      defaultPrice: price,
      unit,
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
        unit: unit || null,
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
  const updateItem = async (id: number | string, data: { name?: string; category?: string; price?: number; imageUrl?: string; unit?: string; sizePrices?: { P: number; M: number; G: number } }) => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const isService = defaultServices.some(item => item.id === id);
    const isPlanta = plantas.some(planta => planta.id === id);
    const existingDbItem = dbItems.find(item => String(item.item_id) === String(id));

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
          unit: data.unit !== undefined ? data.unit : existingDbItem.unit,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .eq("item_id", String(id));

      if (error) {
        console.error("Erro ao atualizar item:", error);
        throw error;
      }
    } else if (isService) {
      // Criar customização de serviço
      const service = defaultServices.find(item => item.id === id)!;
      const { error } = await getSupabase()
        .from("catalog_items")
        .insert({
          user_id: user.id,
          item_id: id,
          name: data.name ?? service.name,
          category: data.category ?? service.category,
          image: service.image,
          image_url: data.imageUrl ?? service.imageUrl ?? null,
          default_price: data.price ?? service.defaultPrice,
          size_prices: data.sizePrices ?? service.sizePrices ?? null,
          unit: service.unit ?? null,
          is_custom: false,
          is_hidden: false,
        });

      if (error) {
        console.error("Erro ao criar customização:", error);
        throw error;
      }
    } else if (isPlanta) {
      // Criar customização de planta
      const planta = plantas.find(p => p.id === id)!;
      const { error } = await getSupabase()
        .from("catalog_items")
        .insert({
          user_id: user.id,
          item_id: String(id),
          name: data.name ?? planta.name,
          category: "Plantas",
          image: "🌿",
          image_url: data.imageUrl ?? planta.imageUrl ?? null,
          default_price: data.price ?? planta.defaultPrice,
          size_prices: data.sizePrices ?? null,
          is_custom: false,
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
  const deleteItem = async (id: number | string) => {
    if (!user?.id) throw new Error("Usuário não autenticado");

    const isService = defaultServices.some(item => item.id === id);
    const isPlanta = plantas.some(planta => planta.id === id);
    const existingDbItem = dbItems.find(item => String(item.item_id) === String(id));

    if (isService || isPlanta) {
      // Para serviços e plantas, marcar como oculto
      if (existingDbItem) {
        await getSupabase()
          .from("catalog_items")
          .update({ is_hidden: true, updated_at: new Date().toISOString() })
          .eq("user_id", user.id)
          .eq("item_id", String(id));
      } else {
        // Criar registro para marcar como oculto
        const item = isService
          ? defaultServices.find(s => s.id === id)!
          : plantas.find(p => p.id === id)!;

        await getSupabase()
          .from("catalog_items")
          .insert({
            user_id: user.id,
            item_id: String(id),
            name: item.name,
            category: item.category,
            image: item.image,
            image_url: item.imageUrl ?? null,
            default_price: item.defaultPrice,
            is_custom: false,
            is_hidden: true,
          });
      }
    } else {
      // Para itens customizados pelo usuário, deletar do banco
      await getSupabase()
        .from("catalog_items")
        .delete()
        .eq("user_id", user.id)
        .eq("item_id", String(id));
    }

    // Remover do carrinho se presente
    setCart((prev) => prev.filter((item) => String(item.catalogId) !== String(id)));
    await loadCatalogFromDb();
  };

  // Duplicar item
  const duplicateItem = async (id: number | string): Promise<CatalogItem | null> => {
    const item = items.find(i => String(i.id) === String(id));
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
