import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type EventType = "service" | "visit" | "meeting";

interface Event {
  id: string;
  title: string;
  client: string;
  date: string;
  time: string;
  location: string;
  type: EventType;
}

export default function Agenda() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [newEvent, setNewEvent] = useState({
    title: "",
    client: "",
    date: "",
    time: "",
    location: "",
    type: "service" as EventType,
  });

  // Fetch events from Supabase
  const fetchEvents = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("user_id", user.id)
        .order("event_date", { ascending: true });

      if (error) throw error;

      setEvents(
        (data || []).map((e) => ({
          id: e.id,
          title: e.title,
          client: e.client_name || "",
          date: e.event_date,
          time: e.event_time,
          location: e.location || "",
          type: e.event_type as EventType,
        }))
      );
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Erro ao carregar eventos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [user]);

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

  const handleAddEvent = async () => {
    if (!user) return;
    if (!newEvent.title || !newEvent.date || !newEvent.time) {
      toast.error("Preencha todos os campos obrigatorios");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.from("events").insert({
        user_id: user.id,
        title: newEvent.title,
        client_name: newEvent.client || null,
        event_date: newEvent.date,
        event_time: newEvent.time,
        location: newEvent.location || null,
        event_type: newEvent.type,
      });

      if (error) throw error;

      toast.success("Evento adicionado com sucesso!");
      setIsAddDialogOpen(false);
      setNewEvent({ title: "", client: "", date: "", time: "", location: "", type: "service" });
      fetchEvents();
    } catch (error) {
      console.error("Error adding event:", error);
      toast.error("Erro ao adicionar evento");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingEvent) return;
    if (!editingEvent.title || !editingEvent.date || !editingEvent.time) {
      toast.error("Preencha todos os campos obrigatorios");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("events")
        .update({
          title: editingEvent.title,
          client_name: editingEvent.client || null,
          event_date: editingEvent.date,
          event_time: editingEvent.time,
          location: editingEvent.location || null,
          event_type: editingEvent.type,
        })
        .eq("id", editingEvent.id);

      if (error) throw error;

      toast.success("Evento atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setEditingEvent(null);
      fetchEvents();
    } catch (error) {
      console.error("Error updating event:", error);
      toast.error("Erro ao atualizar evento");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    try {
      const { error } = await supabase.from("events").delete().eq("id", id);
      if (error) throw error;

      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("Evento excluido com sucesso!");
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Erro ao excluir evento");
    }
  };

  const upcomingEvents = events
    .filter((event) => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Agenda</h1>
        <p className="text-muted-foreground">Gerencie seus compromissos</p>
      </div>

      {/* Actions Bar */}
      <div className="flex justify-between items-center mb-6">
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
              <div className="space-y-2">
                <Label htmlFor="eventType">Tipo</Label>
                <Select
                  value={newEvent.type}
                  onValueChange={(value: EventType) => setNewEvent({ ...newEvent, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="service">Serviço</SelectItem>
                    <SelectItem value="visit">Visita</SelectItem>
                    <SelectItem value="meeting">Reunião</SelectItem>
                  </SelectContent>
                </Select>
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
              <Button onClick={handleAddEvent} className="w-full" disabled={isSaving}>
                {isSaving ? "Salvando..." : "Adicionar Evento"}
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
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="flex-shrink-0">
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditEvent(event)}>
                          <Edit size={14} className="mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-destructive"
                        >
                          <Trash2 size={14} className="mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

      {/* Edit Event Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Evento</DialogTitle>
          </DialogHeader>
          {editingEvent && (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="editEventTitle">Titulo *</Label>
                <Input
                  id="editEventTitle"
                  placeholder="Ex: Manutencao de jardim"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEventClient">Cliente</Label>
                <Input
                  id="editEventClient"
                  placeholder="Nome do cliente"
                  value={editingEvent.client}
                  onChange={(e) => setEditingEvent({ ...editingEvent, client: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEventType">Tipo</Label>
                <Select
                  value={editingEvent.type}
                  onValueChange={(value: EventType) => setEditingEvent({ ...editingEvent, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="service">Serviço</SelectItem>
                    <SelectItem value="visit">Visita</SelectItem>
                    <SelectItem value="meeting">Reunião</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editEventDate">Data *</Label>
                  <Input
                    id="editEventDate"
                    type="date"
                    value={editingEvent.date}
                    onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editEventTime">Horario *</Label>
                  <Input
                    id="editEventTime"
                    type="time"
                    value={editingEvent.time}
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEventLocation">Local</Label>
                <Input
                  id="editEventLocation"
                  placeholder="Endereco ou local"
                  value={editingEvent.location}
                  onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                />
              </div>
              <Button onClick={handleSaveEdit} className="w-full" disabled={isSaving}>
                {isSaving ? "Salvando..." : "Salvar Alteracoes"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
