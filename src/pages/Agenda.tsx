import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { getSupabase } from "@/lib/supabase";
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

  const fetchEvents = async () => {
    if (!user) return;

    try {
      const { data, error } = await getSupabase()
        .from("events")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: true });

      if (error) throw error;

      setEvents(
        (data || []).map((e) => ({
          id: e.id,
          title: e.title,
          client: e.client || "",
          date: e.date,
          time: e.time,
          location: e.location || "",
          type: e.type as EventType,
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

  const typeConfig = {
    service: { label: "Servico", bg: "bg-emerald-100", text: "text-emerald-600", dot: "bg-emerald-500" },
    visit: { label: "Visita", bg: "bg-blue-100", text: "text-blue-600", dot: "bg-blue-500" },
    meeting: { label: "Reuniao", bg: "bg-purple-100", text: "text-purple-600", dot: "bg-purple-500" },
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
    "Janeiro", "Fevereiro", "Marco", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];

  const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];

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
      const { error } = await getSupabase().from("events").insert({
        user_id: user.id,
        title: newEvent.title,
        client: newEvent.client || null,
        date: newEvent.date,
        time: newEvent.time,
        location: newEvent.location || null,
        type: newEvent.type,
      });

      if (error) throw error;

      toast.success("Evento adicionado!");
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
      const { error } = await getSupabase()
        .from("events")
        .update({
          title: editingEvent.title,
          client: editingEvent.client || null,
          date: editingEvent.date,
          time: editingEvent.time,
          location: editingEvent.location || null,
          type: editingEvent.type,
        })
        .eq("id", editingEvent.id);

      if (error) throw error;

      toast.success("Evento atualizado!");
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
      const { error } = await getSupabase().from("events").delete().eq("id", id);
      if (error) throw error;

      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("Evento excluido!");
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
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="pb-6">
          <p className="text-xs font-medium text-blue-500 mb-0.5">Agenda</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">
            Seus Eventos
          </h1>
        </header>

        {/* Actions */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center justify-center gap-2 py-3 px-5 bg-blue-500 active:bg-blue-600 text-white rounded-full transition-colors text-sm font-medium mb-6">
              <Plus className="w-4 h-4" />
              Novo Evento
            </button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Adicionar Evento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-neutral-500">Titulo *</Label>
                <Input
                  placeholder="Ex: Manutencao de jardim"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="rounded-xl border-neutral-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-neutral-500">Cliente</Label>
                <Input
                  placeholder="Nome do cliente"
                  value={newEvent.client}
                  onChange={(e) => setNewEvent({ ...newEvent, client: e.target.value })}
                  className="rounded-xl border-neutral-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-neutral-500">Tipo</Label>
                <Select
                  value={newEvent.type}
                  onValueChange={(value: EventType) => setNewEvent({ ...newEvent, type: value })}
                >
                  <SelectTrigger className="rounded-xl border-neutral-200">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="service">Servico</SelectItem>
                    <SelectItem value="visit">Visita</SelectItem>
                    <SelectItem value="meeting">Reuniao</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Data *</Label>
                  <Input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Horario *</Label>
                  <Input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-neutral-500">Local</Label>
                <Input
                  placeholder="Endereco ou local"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  className="rounded-xl border-neutral-200"
                />
              </div>
              <button
                onClick={handleAddEvent}
                disabled={isSaving}
                className="w-full py-3 bg-blue-500 active:bg-blue-600 disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-colors"
              >
                {isSaving ? "Salvando..." : "Adicionar Evento"}
              </button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Calendar */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-4 mb-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-neutral-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex gap-1">
              <button
                onClick={() => navigateMonth(-1)}
                className="p-2 rounded-full hover:bg-neutral-100 active:bg-neutral-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-neutral-600" />
              </button>
              <button
                onClick={() => navigateMonth(1)}
                className="p-2 rounded-full hover:bg-neutral-100 active:bg-neutral-200 transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-neutral-600" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day, i) => (
              <div key={i} className="text-center text-[11px] font-medium text-neutral-400 py-2">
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
                    "min-h-[60px] sm:min-h-[70px] p-1 rounded-lg",
                    day ? "bg-neutral-50" : "",
                    isToday && "ring-2 ring-blue-500"
                  )}
                >
                  {day && (
                    <>
                      <span className={cn(
                        "text-xs font-medium",
                        isToday ? "text-blue-500" : "text-neutral-900"
                      )}>
                        {day}
                      </span>
                      <div className="mt-0.5 space-y-0.5">
                        {dayEvents.slice(0, 2).map((event) => (
                          <div
                            key={event.id}
                            className={cn(
                              "text-[10px] px-1 py-0.5 rounded truncate",
                              typeConfig[event.type].bg,
                              typeConfig[event.type].text
                            )}
                            title={event.title}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="text-[10px] text-neutral-400">
                            +{dayEvents.length - 2}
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
        <section className="mb-6">
          <h2 className="text-sm font-semibold text-neutral-900 mb-3">Proximos Eventos</h2>
          <div className="bg-white rounded-xl border border-neutral-200/80 overflow-hidden">
            {upcomingEvents.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
                  <Calendar className="w-5 h-5 text-neutral-400" />
                </div>
                <p className="text-sm font-medium text-neutral-900 mb-0.5">Nenhum evento</p>
                <p className="text-xs text-neutral-500">Adicione seu primeiro evento</p>
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {upcomingEvents.map((event) => (
                  <div key={event.id} className="flex items-center gap-3 p-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                      typeConfig[event.type].bg
                    )}>
                      <Calendar className={cn("w-4 h-4", typeConfig[event.type].text)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 truncate">{event.title}</p>
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(event.date).toLocaleDateString("pt-BR")} {event.time}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-2 rounded-full hover:bg-neutral-100 transition-colors">
                          <MoreVertical className="w-4 h-4 text-neutral-400" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl">
                        <DropdownMenuItem onClick={() => handleEditEvent(event)} className="rounded-lg">
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-500 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Legend */}
        <div className="bg-white rounded-xl border border-neutral-200/80 p-4">
          <h3 className="text-xs font-semibold text-neutral-900 mb-3">Legenda</h3>
          <div className="flex flex-wrap gap-4">
            {Object.entries(typeConfig).map(([type, config]) => (
              <div key={type} className="flex items-center gap-2">
                <div className={cn("w-2.5 h-2.5 rounded-full", config.dot)} />
                <span className="text-xs text-neutral-500">{config.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Event Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Editar Evento</DialogTitle>
            </DialogHeader>
            {editingEvent && (
              <div className="space-y-4 mt-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Titulo *</Label>
                  <Input
                    placeholder="Ex: Manutencao de jardim"
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Cliente</Label>
                  <Input
                    placeholder="Nome do cliente"
                    value={editingEvent.client}
                    onChange={(e) => setEditingEvent({ ...editingEvent, client: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Tipo</Label>
                  <Select
                    value={editingEvent.type}
                    onValueChange={(value: EventType) => setEditingEvent({ ...editingEvent, type: value })}
                  >
                    <SelectTrigger className="rounded-xl border-neutral-200">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="service">Servico</SelectItem>
                      <SelectItem value="visit">Visita</SelectItem>
                      <SelectItem value="meeting">Reuniao</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-neutral-500">Data *</Label>
                    <Input
                      type="date"
                      value={editingEvent.date}
                      onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                      className="rounded-xl border-neutral-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-neutral-500">Horario *</Label>
                    <Input
                      type="time"
                      value={editingEvent.time}
                      onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                      className="rounded-xl border-neutral-200"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-neutral-500">Local</Label>
                  <Input
                    placeholder="Endereco ou local"
                    value={editingEvent.location}
                    onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                    className="rounded-xl border-neutral-200"
                  />
                </div>
                <button
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="w-full py-3 bg-blue-500 active:bg-blue-600 disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-colors"
                >
                  {isSaving ? "Salvando..." : "Salvar Alteracoes"}
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <div className="h-6" />
      </div>
    </DashboardLayout>
  );
}
