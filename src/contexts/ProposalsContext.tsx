import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface ProposalItem {
  id: number;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
}

export interface ProposalClient {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export type ServiceType = "manutencao" | "paisagismo" | "outro";

export const SERVICE_TYPES: Record<ServiceType, { label: string; icon: string }> = {
  manutencao: { label: "Manutenção", icon: "🌿" },
  paisagismo: { label: "Paisagismo", icon: "🎨" },
  outro: { label: "Outro", icon: "📋" },
};

export interface Proposal {
  id: string;
  client: ProposalClient;
  serviceType: ServiceType;
  title: string;
  description: string;
  items: ProposalItem[];
  notes: string;
  validUntil: string;
  status: "draft" | "sent" | "viewed" | "approved" | "expired";
  total: number;
  createdAt: string;
  sentAt?: string;
  viewedAt?: string;
  approvedAt?: string;
  signature?: string;
}

interface ProposalsContextType {
  proposals: Proposal[];
  isLoading: boolean;
  createProposal: (data: Omit<Proposal, "id" | "createdAt" | "status" | "total">) => Proposal;
  updateProposal: (id: string, data: Partial<Proposal>) => void;
  deleteProposal: (id: string) => void;
  duplicateProposal: (id: string) => Proposal | null;
  getProposal: (id: string) => Proposal | undefined;
  markAsSent: (id: string) => void;
  markAsViewed: (id: string) => void;
  markAsApproved: (id: string, signature: string) => void;
}

const ProposalsContext = createContext<ProposalsContextType | undefined>(undefined);

const STORAGE_KEY = "jardinei_proposals";

// Generate unique ID
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Calculate proposal total
function calculateTotal(items: ProposalItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

// Generate dates relative to today
const now = new Date();
const daysAgo = (days: number) => {
  const date = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return date.toISOString();
};
const daysFromNow = (days: number) => {
  const date = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  return date.toISOString().split("T")[0];
};

// Initial demo data
const initialProposals: Proposal[] = [
  {
    id: "demo1",
    client: { id: 1, name: "Carlos Silva", email: "carlos@email.com", phone: "(11) 99999-1111" },
    serviceType: "paisagismo",
    title: "Implantação de Jardim",
    description: "Projeto completo de jardim residencial com plantas tropicais",
    items: [
      { id: 1, name: "Palmeira Imperial", description: "Altura 2m", quantity: 2, unitPrice: 450 },
      { id: 2, name: "Ixora Vermelha", description: "Muda grande", quantity: 6, unitPrice: 35 },
      { id: 3, name: "Mão de obra", description: "Instalação completa", quantity: 1, unitPrice: 1200 },
    ],
    notes: "Inclui preparação do solo e adubação inicial.",
    validUntil: daysFromNow(30),
    status: "approved",
    total: 2310,
    createdAt: daysAgo(5),
    sentAt: daysAgo(5),
    viewedAt: daysAgo(4),
    approvedAt: daysAgo(3),
    signature: "Carlos Silva",
  },
  {
    id: "demo2",
    client: { id: 2, name: "Maria Santos", email: "maria@email.com", phone: "(11) 99999-2222" },
    serviceType: "manutencao",
    title: "Manutenção Mensal",
    description: "Serviço de manutenção mensal do jardim",
    items: [
      { id: 1, name: "Poda de arbustos", description: "", quantity: 1, unitPrice: 150 },
      { id: 2, name: "Adubação", description: "", quantity: 1, unitPrice: 80 },
      { id: 3, name: "Controle de pragas", description: "", quantity: 1, unitPrice: 120 },
    ],
    notes: "Visita mensal agendada para primeira semana do mês.",
    validUntil: daysFromNow(14),
    status: "viewed",
    total: 350,
    createdAt: daysAgo(3),
    sentAt: daysAgo(3),
    viewedAt: daysAgo(2),
  },
  {
    id: "demo3",
    client: { id: 3, name: "Pedro Almeida", email: "pedro@email.com", phone: "(11) 99999-3333" },
    serviceType: "outro",
    title: "Poda de Árvores",
    description: "Poda de formação em árvores frutíferas",
    items: [
      { id: 1, name: "Poda de mangueira", description: "Árvore grande", quantity: 1, unitPrice: 350 },
      { id: 2, name: "Poda de jabuticabeira", description: "Árvore média", quantity: 2, unitPrice: 180 },
      { id: 3, name: "Recolhimento de galhos", description: "", quantity: 1, unitPrice: 180 },
    ],
    notes: "Necessário acesso ao quintal. Previsão de 1 dia de trabalho.",
    validUntil: daysFromNow(10),
    status: "sent",
    total: 890,
    createdAt: daysAgo(2),
    sentAt: daysAgo(2),
  },
  {
    id: "demo4",
    client: { id: 4, name: "Ana Costa", email: "ana@email.com", phone: "(11) 99999-4444" },
    serviceType: "outro",
    title: "Sistema de Irrigação",
    description: "Instalação de sistema de irrigação automatizado",
    items: [
      { id: 1, name: "Projeto de irrigação", description: "", quantity: 1, unitPrice: 500 },
      { id: 2, name: "Material hidráulico", description: "Tubos, conexões, aspersores", quantity: 1, unitPrice: 1200 },
      { id: 3, name: "Controlador digital", description: "8 zonas", quantity: 1, unitPrice: 800 },
      { id: 4, name: "Mão de obra", description: "Instalação completa", quantity: 1, unitPrice: 700 },
    ],
    notes: "Inclui programação do sistema e treinamento de uso.",
    validUntil: daysFromNow(5),
    status: "draft",
    total: 3200,
    createdAt: daysAgo(1),
  },
  {
    id: "demo5",
    client: { id: 5, name: "João Oliveira", email: "joao@email.com", phone: "(11) 99999-5555" },
    serviceType: "paisagismo",
    title: "Projeto Paisagístico",
    description: "Projeto paisagístico completo para residência",
    items: [
      { id: 1, name: "Projeto 3D", description: "Visualização completa", quantity: 1, unitPrice: 2000 },
      { id: 2, name: "Lista de espécies", description: "Seleção personalizada", quantity: 1, unitPrice: 500 },
      { id: 3, name: "Acompanhamento", description: "3 visitas técnicas", quantity: 1, unitPrice: 1500 },
      { id: 4, name: "Memorial descritivo", description: "", quantity: 1, unitPrice: 1000 },
    ],
    notes: "Projeto para área de 500m². Prazo de entrega: 15 dias úteis.",
    validUntil: daysAgo(10).split("T")[0],
    status: "expired",
    total: 5000,
    createdAt: daysAgo(20),
    sentAt: daysAgo(20),
  },
];

export function ProposalsProvider({ children }: { children: ReactNode }) {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setProposals(data);
      } catch {
        // If parsing fails, use initial data
        setProposals(initialProposals);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProposals));
      }
    } else {
      // First time: use initial demo data
      setProposals(initialProposals);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProposals));
    }
    setIsLoading(false);
  }, []);

  // Save to localStorage whenever proposals change
  useEffect(() => {
    if (!isLoading && proposals.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(proposals));
    }
  }, [proposals, isLoading]);

  const createProposal = (data: Omit<Proposal, "id" | "createdAt" | "status" | "total">): Proposal => {
    const newProposal: Proposal = {
      ...data,
      id: generateId(),
      status: "draft",
      total: calculateTotal(data.items),
      createdAt: new Date().toISOString(),
    };
    setProposals((prev) => [newProposal, ...prev]);
    return newProposal;
  };

  const updateProposal = (id: string, data: Partial<Proposal>) => {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...data };
          // Recalculate total if items changed
          if (data.items) {
            updated.total = calculateTotal(data.items);
          }
          return updated;
        }
        return p;
      })
    );
  };

  const deleteProposal = (id: string) => {
    setProposals((prev) => prev.filter((p) => p.id !== id));
  };

  const duplicateProposal = (id: string): Proposal | null => {
    const original = proposals.find((p) => p.id === id);
    if (!original) return null;

    const duplicate: Proposal = {
      ...original,
      id: generateId(),
      title: `${original.title} (cópia)`,
      status: "draft",
      createdAt: new Date().toISOString(),
      sentAt: undefined,
      viewedAt: undefined,
      approvedAt: undefined,
      signature: undefined,
    };
    setProposals((prev) => [duplicate, ...prev]);
    return duplicate;
  };

  const getProposal = (id: string): Proposal | undefined => {
    return proposals.find((p) => p.id === id);
  };

  const markAsSent = (id: string) => {
    setProposals((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: "sent" as const, sentAt: new Date().toISOString() }
          : p
      )
    );
  };

  const markAsViewed = (id: string) => {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id === id && p.status === "sent") {
          return { ...p, status: "viewed" as const, viewedAt: new Date().toISOString() };
        }
        return p;
      })
    );
  };

  const markAsApproved = (id: string, signature: string) => {
    setProposals((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "approved" as const,
              approvedAt: new Date().toISOString(),
              signature,
            }
          : p
      )
    );
  };

  return (
    <ProposalsContext.Provider
      value={{
        proposals,
        isLoading,
        createProposal,
        updateProposal,
        deleteProposal,
        duplicateProposal,
        getProposal,
        markAsSent,
        markAsViewed,
        markAsApproved,
      }}
    >
      {children}
    </ProposalsContext.Provider>
  );
}

export function useProposals() {
  const context = useContext(ProposalsContext);
  if (context === undefined) {
    throw new Error("useProposals must be used within a ProposalsProvider");
  }
  return context;
}
