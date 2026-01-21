import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getSupabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  FileText,
  Users,
  Sprout,
  Calendar,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Eye,
  CheckCircle,
  BarChart3,
  Leaf,
  Crown,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchAvatar = async () => {
      if (!user) return;
      try {
        const { data } = await getSupabase()
          .from("profiles")
          .select("avatar_url")
          .eq("user_id", user.id)
          .single();
        if (data?.avatar_url) {
          setAvatarUrl(data.avatar_url);
        }
      } catch (error) {
        console.error("Error fetching avatar:", error);
      }
    };
    fetchAvatar();
  }, [user]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "proposal_viewed":
        return <Eye className="w-4 h-4 text-blue-500" />;
      case "proposal_approved":
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      default:
        return <Bell className="w-4 h-4 text-neutral-400" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Agora";
    if (diffMins < 60) return `${diffMins}min`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Propostas", icon: FileText, href: "/propostas" },
    { name: "Clientes", icon: Users, href: "/clientes" },
    { name: "Agenda", icon: Calendar, href: "/agenda" },
    { name: "Relatorios", icon: BarChart3, href: "/relatorios" },
    { name: "Meus Itens", icon: Sprout, href: "/catalogo" },
    { name: "Configuracoes", icon: Settings, href: "/configuracoes" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex w-full overflow-x-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 bg-white border-r border-neutral-200/80">
        {/* Logo */}
        <div className="flex items-center h-14 px-4 border-b border-neutral-200/80">
          <Link to="/dashboard">
            <Logo size="sm" />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href !== "/dashboard" && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald-50 text-emerald-600"
                    : "text-neutral-600 hover:bg-neutral-100 active:bg-neutral-200"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-emerald-600" : "text-neutral-400")} />
                {item.name}
              </Link>
            );
          })}

          {/* Plan Upgrade Card */}
          <div className="mt-4 pt-4 border-t border-neutral-200/80">
            <Link
              to="/upgrade"
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 hover:from-emerald-100 hover:to-green-100 active:from-emerald-200 active:to-green-200"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center">
                <Crown className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-emerald-700 font-semibold text-sm">Meu Plano</p>
                <p className="text-emerald-500 text-[10px]">{user?.plan || "Grátis"}</p>
              </div>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </Link>
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-neutral-200/80">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-neutral-100 active:bg-neutral-200 transition-colors">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-sm font-semibold">
                    {user?.initials || "US"}
                  </div>
                )}
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-neutral-900 truncate">{user?.name || "Usuario"}</p>
                  <p className="text-[11px] text-neutral-500">{user?.plan || "Plano Gratis"}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 rounded-xl">
              <DropdownMenuItem asChild className="rounded-lg">
                <Link to="/configuracoes" className="cursor-pointer">
                  <Settings className="w-4 h-4 mr-2" />
                  Configuracoes
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-500 rounded-lg cursor-pointer">
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-50 bg-black/40 transition-opacity",
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white transform transition-transform duration-300 ease-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-neutral-200/80">
          <Logo size="sm" />
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5 text-neutral-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href !== "/dashboard" && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-emerald-50 text-emerald-600"
                    : "text-neutral-600 active:bg-neutral-100"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-emerald-600" : "text-neutral-400")} />
                {item.name}
              </Link>
            );
          })}

          {/* Plan Upgrade Card - Mobile */}
          <div className="mt-4 pt-4 border-t border-neutral-200/80">
            <Link
              to="/upgrade"
              onClick={() => setIsSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 active:from-emerald-100 active:to-green-100"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center">
                <Crown className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-emerald-700 font-semibold text-sm">Meu Plano</p>
                <p className="text-emerald-500 text-[10px]">{user?.plan || "Grátis"}</p>
              </div>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </Link>
          </div>
        </nav>

        {/* User Section */}
        <div className="p-3 border-t border-neutral-200/80">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-50 mb-3">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-sm font-semibold">
                {user?.initials || "US"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-900 truncate">{user?.name || "Usuario"}</p>
              <p className="text-xs text-neutral-500">{user?.plan || "Plano Gratis"}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 active:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-60">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-neutral-200/80 h-14 flex items-center justify-between px-4 lg:px-6">
          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 -ml-2 rounded-full hover:bg-neutral-100 active:bg-neutral-200 transition-colors"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="w-5 h-5 text-neutral-700" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <DropdownMenu onOpenChange={(open) => open && unreadCount > 0 && markAllAsRead()}>
              <DropdownMenuTrigger asChild>
                <button className="relative p-2 rounded-full hover:bg-neutral-100 active:bg-neutral-200 transition-colors">
                  <Bell className="w-5 h-5 text-neutral-600" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 rounded-xl">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-2">
                      <Bell className="w-5 h-5 text-neutral-400" />
                    </div>
                    <p className="text-sm text-neutral-500">Nenhuma notificacao</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
                      <span className="text-sm font-semibold text-neutral-900">Notificacoes</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllAsRead()}
                          className="text-xs text-blue-500 font-medium"
                        >
                          Marcar como lidas
                        </button>
                      )}
                    </div>
                    <div className="max-h-[280px] overflow-y-auto">
                      {notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => {
                            if (!notification.read) markAsRead(notification.id);
                            if (notification.metadata?.proposalId) {
                              navigate(`/propostas/${notification.metadata.proposalId}`);
                            }
                          }}
                          className={cn(
                            "flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-neutral-50 transition-colors",
                            !notification.read && "bg-blue-50/50"
                          )}
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn(
                              "text-sm text-neutral-900",
                              !notification.read && "font-medium"
                            )}>
                              {notification.title}
                            </p>
                            <p className="text-xs text-neutral-500 truncate">
                              {notification.message}
                            </p>
                          </div>
                          <span className="text-[10px] text-neutral-400 flex-shrink-0">
                            {formatTimeAgo(notification.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Avatar - Desktop */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-neutral-200/80 ml-2">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-semibold">
                  {user?.initials || "US"}
                </div>
              )}
              <span className="text-sm font-medium text-neutral-900">{user?.name?.split(" ")[0] || "Usuario"}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
