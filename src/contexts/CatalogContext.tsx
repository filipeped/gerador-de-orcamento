import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface CatalogItem {
  id: number;
  name: string;
  category: string;
  image: string;
  defaultPrice: number;
  customPrice?: number;
}

export interface CartItem {
  catalogId: number;
  name: string;
  image: string;
  quantity: number;
  price: number;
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
  addCustomItem: (name: string, category: string, price: number) => CatalogItem;
  deleteCustomItem: (id: number) => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

const PRICES_KEY = "jardinei_catalog_prices";
const CUSTOM_ITEMS_KEY = "jardinei_catalog_custom";

// Catálogo base de plantas/serviços
const defaultItems: CatalogItem[] = [
  { id: 1, name: "Palmeira Areca", category: "Palmeiras", image: "🌴", defaultPrice: 120 },
  { id: 2, name: "Lavanda", category: "Flores", image: "💜", defaultPrice: 25 },
  { id: 3, name: "Samambaia", category: "Folhagens", image: "🌿", defaultPrice: 35 },
  { id: 4, name: "Buxinho", category: "Arbustos", image: "🌳", defaultPrice: 45 },
  { id: 5, name: "Rosa do Deserto", category: "Flores", image: "🌺", defaultPrice: 80 },
  { id: 6, name: "Grama Esmeralda (m²)", category: "Forrações", image: "🌱", defaultPrice: 12 },
  { id: 7, name: "Costela de Adão", category: "Folhagens", image: "🪴", defaultPrice: 90 },
  { id: 8, name: "Ipê Amarelo", category: "Árvores", image: "🌳", defaultPrice: 180 },
  { id: 9, name: "Hortênsia", category: "Flores", image: "💐", defaultPrice: 55 },
  { id: 10, name: "Capim do Texas", category: "Ornamentais", image: "🌾", defaultPrice: 30 },
  { id: 11, name: "Jasmim-manga", category: "Flores", image: "🌸", defaultPrice: 150 },
  { id: 12, name: "Espada de São Jorge", category: "Folhagens", image: "🌵", defaultPrice: 28 },
  { id: 13, name: "Ixora", category: "Arbustos", image: "🌺", defaultPrice: 32 },
  { id: 14, name: "Pingo de Ouro", category: "Arbustos", image: "✨", defaultPrice: 15 },
  { id: 15, name: "Agave", category: "Ornamentais", image: "🌵", defaultPrice: 95 },
  // Serviços comuns
  { id: 100, name: "Mão de Obra (hora)", category: "Serviços", image: "👷", defaultPrice: 80 },
  { id: 101, name: "Mão de Obra (dia)", category: "Serviços", image: "👷", defaultPrice: 350 },
  { id: 102, name: "Poda de Árvore", category: "Serviços", image: "✂️", defaultPrice: 200 },
  { id: 103, name: "Poda de Arbusto", category: "Serviços", image: "✂️", defaultPrice: 50 },
  { id: 104, name: "Adubação", category: "Serviços", image: "🧪", defaultPrice: 80 },
  { id: 105, name: "Controle de Pragas", category: "Serviços", image: "🐛", defaultPrice: 120 },
  { id: 106, name: "Preparação do Solo (m²)", category: "Serviços", image: "🪨", defaultPrice: 25 },
  { id: 107, name: "Irrigação - Instalação", category: "Serviços", image: "💧", defaultPrice: 500 },
  { id: 108, name: "Projeto Paisagístico", category: "Serviços", image: "📐", defaultPrice: 800 },
];

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [customPrices, setCustomPrices] = useState<Record<number, number>>({});
  const [customItems, setCustomItems] = useState<CatalogItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load custom prices and items from localStorage
  useEffect(() => {
    const storedPrices = localStorage.getItem(PRICES_KEY);
    if (storedPrices) {
      try {
        setCustomPrices(JSON.parse(storedPrices));
      } catch {
        // ignore
      }
    }

    const storedItems = localStorage.getItem(CUSTOM_ITEMS_KEY);
    if (storedItems) {
      try {
        setCustomItems(JSON.parse(storedItems));
      } catch {
        // ignore
      }
    }
  }, []);

  // Save custom prices to localStorage
  useEffect(() => {
    if (Object.keys(customPrices).length > 0) {
      localStorage.setItem(PRICES_KEY, JSON.stringify(customPrices));
    }
  }, [customPrices]);

  // Save custom items to localStorage
  useEffect(() => {
    localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(customItems));
  }, [customItems]);

  // Combine default items with custom items
  const items: CatalogItem[] = [
    ...defaultItems.map((item) => ({
      ...item,
      customPrice: customPrices[item.id],
    })),
    ...customItems.map((item) => ({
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
          quantity,
          price: getPrice(item.id),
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

  const addCustomItem = (name: string, category: string, price: number): CatalogItem => {
    const newItem: CatalogItem = {
      id: Date.now(),
      name,
      category,
      image: category === "Serviços" ? "🔧" : "🌿",
      defaultPrice: price,
    };
    setCustomItems((prev) => [...prev, newItem]);
    return newItem;
  };

  const deleteCustomItem = (id: number) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== id));
    // Also remove from cart if present
    setCart((prev) => prev.filter((item) => item.catalogId !== id));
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
        addCustomItem,
        deleteCustomItem,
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
