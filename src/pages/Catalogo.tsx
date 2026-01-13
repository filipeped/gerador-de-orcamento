import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  Sun,
  Droplets,
  Ruler,
  ChevronLeft,
  Sprout,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Mock plant data
const plantsData = [
  {
    id: 1,
    name: "Palmeira Areca",
    scientific: "Dypsis lutescens",
    category: "Palmeiras",
    light: "full",
    water: "medium",
    size: "large",
    description: "Palmeira elegante com folhas arqueadas, ideal para interiores amplos e jardins tropicais.",
    priceMin: 45,
    priceMax: 180,
    image: "🌴",
  },
  {
    id: 2,
    name: "Lavanda",
    scientific: "Lavandula angustifolia",
    category: "Flores",
    light: "full",
    water: "low",
    size: "small",
    description: "Planta aromática com flores roxas, perfeita para bordaduras e jardins mediterrâneos.",
    priceMin: 15,
    priceMax: 35,
    image: "💜",
  },
  {
    id: 3,
    name: "Samambaia",
    scientific: "Nephrolepis exaltata",
    category: "Folhagens",
    light: "shade",
    water: "high",
    size: "medium",
    description: "Folhagem exuberante ideal para áreas sombreadas e vasos suspensos.",
    priceMin: 20,
    priceMax: 60,
    image: "🌿",
  },
  {
    id: 4,
    name: "Buxinho",
    scientific: "Buxus sempervirens",
    category: "Arbustos",
    light: "partial",
    water: "medium",
    size: "medium",
    description: "Arbusto clássico para topiaria e cercas vivas, folhagem densa e perene.",
    priceMin: 25,
    priceMax: 80,
    image: "🌳",
  },
  {
    id: 5,
    name: "Rosa do Deserto",
    scientific: "Adenium obesum",
    category: "Flores",
    light: "full",
    water: "low",
    size: "small",
    description: "Suculenta com flores exuberantes em tons de rosa, vermelho e branco.",
    priceMin: 30,
    priceMax: 150,
    image: "🌺",
  },
  {
    id: 6,
    name: "Grama Esmeralda",
    scientific: "Zoysia japonica",
    category: "Forrações",
    light: "full",
    water: "medium",
    size: "small",
    description: "Grama densa e resistente, ideal para gramados residenciais.",
    priceMin: 8,
    priceMax: 15,
    image: "🌱",
  },
  {
    id: 7,
    name: "Costela de Adão",
    scientific: "Monstera deliciosa",
    category: "Folhagens",
    light: "partial",
    water: "medium",
    size: "large",
    description: "Planta tropical com folhas grandes e recortadas, muito decorativa.",
    priceMin: 40,
    priceMax: 200,
    image: "🪴",
  },
  {
    id: 8,
    name: "Ipê Amarelo",
    scientific: "Handroanthus albus",
    category: "Árvores",
    light: "full",
    water: "medium",
    size: "large",
    description: "Árvore símbolo do Brasil, floração amarela espetacular na primavera.",
    priceMin: 80,
    priceMax: 350,
    image: "🌳",
  },
  {
    id: 9,
    name: "Hortênsia",
    scientific: "Hydrangea macrophylla",
    category: "Flores",
    light: "partial",
    water: "high",
    size: "medium",
    description: "Arbusto com inflorescências grandes em tons de azul, rosa ou branco.",
    priceMin: 35,
    priceMax: 90,
    image: "💐",
  },
  {
    id: 10,
    name: "Capim do Texas",
    scientific: "Pennisetum setaceum",
    category: "Ornamentais",
    light: "full",
    water: "low",
    size: "medium",
    description: "Gramínea ornamental com plumas decorativas, resistente à seca.",
    priceMin: 18,
    priceMax: 45,
    image: "🌾",
  },
  {
    id: 11,
    name: "Jasmim-manga",
    scientific: "Plumeria rubra",
    category: "Flores",
    light: "full",
    water: "medium",
    size: "large",
    description: "Árvore tropical com flores perfumadas em cores vibrantes.",
    priceMin: 60,
    priceMax: 250,
    image: "🌸",
  },
  {
    id: 12,
    name: "Espada de São Jorge",
    scientific: "Dracaena trifasciata",
    category: "Folhagens",
    light: "partial",
    water: "low",
    size: "medium",
    description: "Planta resistente e purificadora de ar, folhas verticais listradas.",
    priceMin: 15,
    priceMax: 50,
    image: "🌵",
  },
];

const categories = ["Todas", "Arbustos", "Árvores", "Flores", "Folhagens", "Forrações", "Ornamentais", "Palmeiras"];
const lightOptions = [
  { value: "full", label: "Sol pleno", icon: "☀️" },
  { value: "partial", label: "Meia-sombra", icon: "⛅" },
  { value: "shade", label: "Sombra", icon: "🌥️" },
];
const waterOptions = [
  { value: "low", label: "Baixa", icon: "💧" },
  { value: "medium", label: "Média", icon: "💧💧" },
  { value: "high", label: "Alta", icon: "💧💧💧" },
];

export default function Catalogo() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<typeof plantsData[0] | null>(null);

  const filteredPlants = plantsData.filter((plant) => {
    const matchesSearch =
      plant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plant.scientific.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todas" || plant.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getLightLabel = (value: string) => lightOptions.find((l) => l.value === value);
  const getWaterLabel = (value: string) => waterOptions.find((w) => w.value === value);

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-muted rounded-lg" aria-label="Voltar ao dashboard">
            <ChevronLeft size={24} />
          </Link>
          <div className="flex-1">
            <h1 className="font-display font-bold text-lg">Catálogo de Plantas</h1>
            <p className="text-xs text-muted-foreground">{filteredPlants.length} plantas disponíveis</p>
          </div>
          <Logo size="sm" />
        </div>
      </header>

      {/* Search & Filters */}
      <div className="container mx-auto px-4 py-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            placeholder="Buscar por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-12 h-12 rounded-xl"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors",
              showFilters ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            )}
            aria-label={showFilters ? "Ocultar filtros" : "Mostrar filtros"}
          >
            <Filter size={18} />
          </button>
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                selectedCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Plants Grid */}
      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPlants.map((plant) => (
            <button
              key={plant.id}
              onClick={() => setSelectedPlant(plant)}
              className="bg-card rounded-2xl border border-border overflow-hidden text-left hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300"
              aria-label={`Ver detalhes de ${plant.name}`}
            >
              {/* Plant Image */}
              <div
                className="aspect-square bg-verde-50 flex items-center justify-center text-6xl"
                role="img"
                aria-label={plant.name}
              >
                {plant.image}
              </div>

              {/* Plant Info */}
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-0.5">{plant.name}</h3>
                <p className="text-xs text-muted-foreground italic mb-3">{plant.scientific}</p>

                {/* Tags */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1" title={getLightLabel(plant.light)?.label}>
                    {getLightLabel(plant.light)?.icon}
                  </span>
                  <span className="flex items-center gap-1" title={getWaterLabel(plant.water)?.label}>
                    {getWaterLabel(plant.water)?.icon}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Empty State */}
        {filteredPlants.length === 0 && (
          <div className="text-center py-16">
            <Sprout className="mx-auto text-muted-foreground mb-4" size={48} />
            <h3 className="font-semibold text-lg mb-2">Nenhuma planta encontrada</h3>
            <p className="text-muted-foreground">
              Tente buscar por outro nome ou remova os filtros.
            </p>
          </div>
        )}
      </div>

      {/* Plant Detail Modal */}
      <Dialog open={!!selectedPlant} onOpenChange={() => setSelectedPlant(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedPlant && (
            <>
              {/* Plant Image */}
              <div className="aspect-video bg-verde-50 rounded-xl flex items-center justify-center text-8xl -mx-6 -mt-6 mb-4">
                {selectedPlant.image}
              </div>

              <DialogHeader>
                <DialogTitle className="text-xl">{selectedPlant.name}</DialogTitle>
                <p className="text-sm text-muted-foreground italic">{selectedPlant.scientific}</p>
              </DialogHeader>

              {/* Description */}
              <p className="text-muted-foreground text-sm">
                {selectedPlant.description}
              </p>

              {/* Characteristics Grid */}
              <div className="grid grid-cols-3 gap-4 my-4">
                <div className="bg-muted rounded-xl p-3 text-center">
                  <Sun className="mx-auto mb-1 text-accent" size={20} />
                  <p className="text-xs font-medium">{getLightLabel(selectedPlant.light)?.label}</p>
                </div>
                <div className="bg-muted rounded-xl p-3 text-center">
                  <Droplets className="mx-auto mb-1 text-blue-500" size={20} />
                  <p className="text-xs font-medium">{getWaterLabel(selectedPlant.water)?.label}</p>
                </div>
                <div className="bg-muted rounded-xl p-3 text-center">
                  <Ruler className="mx-auto mb-1 text-primary" size={20} />
                  <p className="text-xs font-medium capitalize">{selectedPlant.size === "large" ? "Grande" : selectedPlant.size === "medium" ? "Médio" : "Pequeno"}</p>
                </div>
              </div>

              {/* Price Range */}
              <div className="bg-verde-50 rounded-xl p-4 border border-verde-200">
                <p className="text-sm text-muted-foreground mb-1">Preço médio de mercado</p>
                <p className="text-xl font-bold text-primary">
                  R$ {selectedPlant.priceMin} - R$ {selectedPlant.priceMax}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setSelectedPlant(null)}>
                  Fechar
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    toast.success(`${selectedPlant.name} adicionada à proposta!`);
                    setSelectedPlant(null);
                  }}
                >
                  <Plus size={18} className="mr-2" />
                  Adicionar à proposta
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
