import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Users,
  Sprout,
  Calendar,
  Settings,
  Rocket,
  LogOut,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Event {
  id: number;
  title: string;
  client: string;
  date: string;
  time: string;
  location: string;
  type: "service" | "visit" | "meeting";
}

export default function Agenda() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    client: "",
    date: "",
    time: "",
    location: "",
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Catálogo", icon: Sprout, href: "/catalogo" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Configurações", icon: Settings, href: "/configuracoes" },
  ];

  const events: Event[] = [
    { id: 1, title: "Implantação de Jardim", client: "Carlos Silva", date: "2024-01-14", time: "09:00", location: "Rua das Flores, 123", type: "service" },
    { id: 2, title: "Manutenção Mensal", client: "Maria Santos", date: "2024-01-15", time: "14:00", location: "Av. Principal, 456", type: "service" },
    { id: 3, title: "Visita Técnica", client: "Pedro Almeida", date: "2024-01-16", time: "10:00", location: "Rua Nova, 789", type: "visit" },
    { id: 4, title: "Poda de Árvores", client: "Roberto Lima", date: "2024-01-18", time: "08:00", location: "Condomínio Verde", type: "service" },
    { id: 5, title: "Reunião - Projeto", client: "Ana Costa", date: "2024-01-19", time: "15:00", location: "Online", type: "meeting" },
  ];

  const typeColors = {
    service: "bg-verde-100 text-verde-700 border-verde-200",
    visit: "bg-blue-100 text-blue-700 border-blue-200",
    meeting: "bg-purple-100 text-purple-700 border-purple-200",
  };

  const typeLabels = {
    service: "Serviço",
    visit: "Visita",
    meeting: "Reunião",
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getEventsForDay = (day: number | null) => {
    if (!day) return [];
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter((event) => event.date === dateStr);
  };

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    toast.success("Evento adicionado com sucesso!");
    setIsAddDialogOpen(false);
    setNewEvent({ title: "", client: "", date: "", time: "", location: "" });
  };

  const upcomingEvents = events
    .filter((event) => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-muted flex w-full">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
        <div className="flex items-center h-16 px-6 border-b border-border">
          <Logo size="md" />
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                location.pathname === item.href
                  ? "bg-verde-100 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="bg-gradient-to-br from-primary to-secondary rounded-xl p-4 text-primary-foreground">
            <div className="flex items-center gap-2 mb-2">
              <Rocket size={18} />
              <span className="font-semibold text-sm">Fazer Upgrade</span>
            </div>
            <p className="text-xs text-verde-200 mb-3">
              Desbloqueie propostas ilimitadas e mais recursos.
            </p>
            <Button variant="heroWhite" size="sm" className="w-full" asChild>
              <Link to="/upgrade">Ver Planos</Link>
            </Button>
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <button className="flex items-center gap-3 w-full px-4 py-2 rounded-xl hover:bg-muted transition-colors">
            <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
              JS
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">João Silva</p>
              <p className="text-xs text-muted-foreground">Plano Essencial</p>
            </div>
            <LogOut size={18} className="text-muted-foreground" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-50 bg-foreground/50 transition-opacity",
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsSidebarOpen(false)}
      />
      <aside
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-card transform transition-transform",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-border">
          <Logo size="md" />
          <button onClick={() => setIsSidebarOpen(false)} aria-label="Fechar menu">
            <X size={24} />
          </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setIsSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                location.pathname === item.href
                  ? "bg-verde-100 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 md:px-8 bg-card/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 hover:bg-muted rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-lg font-semibold">Agenda</h1>
              <p className="text-sm text-muted-foreground">Gerencie seus compromissos</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-muted rounded-lg" aria-label="Notificações">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-verde-100 flex items-center justify-center text-primary font-semibold">
                JS
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 space-y-6">
          {/* Actions Bar */}
          <div className="flex justify-between items-center">
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="hero" size="lg">
                  <Plus size={20} />
                  Novo Evento
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar Evento</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="eventTitle">Título *</Label>
                    <Input
                      id="eventTitle"
                      placeholder="Ex: Manutenção de jardim"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eventClient">Cliente</Label>
                    <Input
                      id="eventClient"
                      placeholder="Nome do cliente"
                      value={newEvent.client}
                      onChange={(e) => setNewEvent({ ...newEvent, client: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="eventDate">Data *</Label>
                      <Input
                        id="eventDate"
                        type="date"
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eventTime">Horário *</Label>
                      <Input
                        id="eventTime"
                        type="time"
                        value={newEvent.time}
                        onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eventLocation">Local</Label>
                    <Input
                      id="eventLocation"
                      placeholder="Endereço ou local"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    />
                  </div>
                  <Button onClick={handleAddEvent} className="w-full">
                    Adicionar Evento
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm p-6">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)} aria-label="Mês anterior">
                    <ChevronLeft size={18} />
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => navigateMonth(1)} aria-label="Próximo mês">
                    <ChevronRight size={18} />
                  </Button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((day) => (
                  <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                    {day}
                  </div>
                ))}
                {getDaysInMonth(currentDate).map((day, index) => {
                  const dayEvents = getEventsForDay(day);
                  const isToday =
                    day === new Date().getDate() &&
                    currentDate.getMonth() === new Date().getMonth() &&
                    currentDate.getFullYear() === new Date().getFullYear();

                  return (
                    <div
                      key={index}
                      className={cn(
                        "min-h-[80px] p-1 border border-border rounded-lg",
                        day ? "bg-background" : "bg-muted/30",
                        isToday && "ring-2 ring-primary"
                      )}
                    >
                      {day && (
                        <>
                          <span className={cn(
                            "text-sm font-medium",
                            isToday && "text-primary"
                          )}>
                            {day}
                          </span>
                          <div className="mt-1 space-y-1">
                            {dayEvents.slice(0, 2).map((event) => (
                              <div
                                key={event.id}
                                className={cn(
                                  "text-xs px-1 py-0.5 rounded truncate border",
                                  typeColors[event.type]
                                )}
                                title={event.title}
                              >
                                {event.title}
                              </div>
                            ))}
                            {dayEvents.length > 2 && (
                              <span className="text-xs text-muted-foreground">
                                +{dayEvents.length - 2} mais
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="p-5 border-b border-border">
                  <h2 className="font-semibold">Próximos Eventos</h2>
                </div>
                <div className="divide-y divide-border">
                  {upcomingEvents.map((event) => (
                    <div key={event.id} className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                          typeColors[event.type]
                        )}>
                          <Calendar size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{event.title}</p>
                          <p className="text-sm text-muted-foreground">{event.client}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {new Date(event.date).toLocaleDateString("pt-BR")} às {event.time}
                            </span>
                          </div>
                          {event.location && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <MapPin size={12} />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {upcomingEvents.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      <Calendar className="mx-auto h-8 w-8 mb-2 opacity-50" />
                      <p className="text-sm">Nenhum evento agendado</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <h3 className="font-semibold mb-3">Legenda</h3>
                <div className="space-y-2">
                  {Object.entries(typeLabels).map(([type, label]) => (
                    <div key={type} className="flex items-center gap-2">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        type === "service" && "bg-verde-500",
                        type === "visit" && "bg-blue-500",
                        type === "meeting" && "bg-purple-500"
                      )} />
                      <span className="text-sm text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
