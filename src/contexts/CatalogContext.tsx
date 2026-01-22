import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";

export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  image: string;
  imageUrl?: string;
  defaultPrice: number;
  customPrice?: number;
  unit?: string; // "un", "kg", "m", "m²", etc.
  size?: "P" | "M" | "G"; // Pequeno, Médio, Grande
  sizePrices?: { P: number; M: number; G: number }; // Preços por tamanho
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
  updatePrice: (id: number, price: number) => void;
  getPrice: (id: number) => number;
  addToCart: (item: CatalogItem, quantity: number) => void;
  removeFromCart: (catalogId: number) => void;
  updateCartQuantity: (catalogId: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  addItem: (name: string, category: string, price: number, imageUrl?: string) => CatalogItem;
  updateItem: (id: number, data: { name?: string; category?: string; price?: number; imageUrl?: string; sizePrices?: { P: number; M: number; G: number } }) => void;
  deleteItem: (id: number) => void;
  restoreDefaults: () => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

// Funções para gerar chaves únicas por usuário
const getPricesKey = (userId: string) => `jardinei_catalog_prices_${userId}`;
const getCustomItemsKey = (userId: string) => `jardinei_catalog_custom_${userId}`;
const getHiddenItemsKey = (userId: string) => `jardinei_catalog_hidden_${userId}`;

// Catálogo de plantas e serviços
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

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [customPrices, setCustomPrices] = useState<Record<number, number>>({});
  const [customItems, setCustomItems] = useState<CatalogItem[]>([]);
  const [hiddenItems, setHiddenItems] = useState<number[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load from localStorage quando usuário muda
  useEffect(() => {
    if (!user?.id) {
      // Limpa dados quando não há usuário logado
      setCustomPrices({});
      setCustomItems([]);
      setHiddenItems([]);
      setCart([]);
      return;
    }

    const storedPrices = localStorage.getItem(getPricesKey(user.id));
    if (storedPrices) {
      try {
        setCustomPrices(JSON.parse(storedPrices));
      } catch {
        setCustomPrices({});
      }
    } else {
      setCustomPrices({});
    }

    const storedItems = localStorage.getItem(getCustomItemsKey(user.id));
    if (storedItems) {
      try {
        setCustomItems(JSON.parse(storedItems));
      } catch {
        setCustomItems([]);
      }
    } else {
      setCustomItems([]);
    }

    const storedHidden = localStorage.getItem(getHiddenItemsKey(user.id));
    if (storedHidden) {
      try {
        setHiddenItems(JSON.parse(storedHidden));
      } catch {
        setHiddenItems([]);
      }
    } else {
      setHiddenItems([]);
    }
  }, [user?.id]);

  // Save custom prices to localStorage
  useEffect(() => {
    if (!user?.id) return;
    if (Object.keys(customPrices).length > 0) {
      localStorage.setItem(getPricesKey(user.id), JSON.stringify(customPrices));
    }
  }, [customPrices, user?.id]);

  // Save custom items to localStorage
  useEffect(() => {
    if (!user?.id) return;
    localStorage.setItem(getCustomItemsKey(user.id), JSON.stringify(customItems));
  }, [customItems, user?.id]);

  // Save hidden items to localStorage
  useEffect(() => {
    if (!user?.id) return;
    localStorage.setItem(getHiddenItemsKey(user.id), JSON.stringify(hiddenItems));
  }, [hiddenItems, user?.id]);

  // Combine default items with custom items, excluding hidden ones
  // Custom items with same ID as default items are overrides
  const items: CatalogItem[] = [
    ...defaultItems
      .filter((item) => !hiddenItems.includes(item.id))
      .map((item) => {
        // Check if there's an override in customItems
        const override = customItems.find((c) => c.id === item.id);
        if (override) {
          return {
            ...item,
            ...override,
            customPrice: customPrices[item.id],
          };
        }
        return {
          ...item,
          customPrice: customPrices[item.id],
        };
      }),
    // Only add custom items that are NOT overrides (new items)
    ...customItems
      .filter((item) => !defaultItems.some((d) => d.id === item.id))
      .map((item) => ({
        ...item,
        customPrice: customPrices[item.id],
      })),
  ];

  const updatePrice = (id: number, price: number) => {
    setCustomPrices((prev) => ({ ...prev, [id]: price }));
  };

  const getPrice = (id: number): number => {
    // Check custom prices first
    if (customPrices[id] !== undefined) {
      return customPrices[id];
    }
    // Check default items
    const defaultItem = defaultItems.find((i) => i.id === id);
    if (defaultItem) {
      return defaultItem.defaultPrice;
    }
    // Check custom items
    const customItem = customItems.find((i) => i.id === id);
    if (customItem) {
      return customItem.defaultPrice;
    }
    return 0;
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

  const addItem = (name: string, category: string, price: number, imageUrl?: string): CatalogItem => {
    const newItem: CatalogItem = {
      id: Date.now(),
      name,
      category,
      image: category === "Serviços" ? "🔧" : "🌿",
      imageUrl,
      defaultPrice: price,
    };
    setCustomItems((prev) => [...prev, newItem]);
    return newItem;
  };

  const updateItem = (id: number, data: { name?: string; category?: string; price?: number; imageUrl?: string; sizePrices?: { P: number; M: number; G: number } }) => {
    const isDefault = defaultItems.some((item) => item.id === id);

    if (isDefault) {
      // For default items, we store modifications in customItems with same ID
      setCustomItems((prev) => {
        const existing = prev.find((item) => item.id === id);
        const defaultItem = defaultItems.find((item) => item.id === id)!;

        if (existing) {
          // Update existing override
          return prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  name: data.name ?? item.name,
                  category: data.category ?? item.category,
                  imageUrl: data.imageUrl !== undefined ? data.imageUrl : item.imageUrl,
                  sizePrices: data.sizePrices ?? item.sizePrices,
                }
              : item
          );
        } else {
          // Create new override for default item
          return [
            ...prev,
            {
              ...defaultItem,
              name: data.name ?? defaultItem.name,
              category: data.category ?? defaultItem.category,
              imageUrl: data.imageUrl,
              sizePrices: data.sizePrices ?? defaultItem.sizePrices,
            },
          ];
        }
      });
    } else {
      // Update custom item directly
      setCustomItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                name: data.name ?? item.name,
                category: data.category ?? item.category,
                imageUrl: data.imageUrl !== undefined ? data.imageUrl : item.imageUrl,
                sizePrices: data.sizePrices ?? item.sizePrices,
              }
            : item
        )
      );
    }

    // Update price separately if provided (for items without sizePrices)
    if (data.price !== undefined) {
      setCustomPrices((prev) => ({ ...prev, [id]: data.price! }));
    }
  };

  const deleteItem = (id: number) => {
    // Check if it's a default item or custom item
    const isDefault = defaultItems.some((item) => item.id === id);
    if (isDefault) {
      // Hide default item
      setHiddenItems((prev) => [...prev, id]);
    } else {
      // Remove custom item
      setCustomItems((prev) => prev.filter((item) => item.id !== id));
    }
    // Also remove from cart if present
    setCart((prev) => prev.filter((item) => item.catalogId !== id));
  };

  const restoreDefaults = () => {
    setHiddenItems([]);
  };

  return (
    <CatalogContext.Provider
      value={{
        items,
        cart,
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
        restoreDefaults,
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
