import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProposalsProvider } from "@/contexts/ProposalsContext";
import { CatalogProvider } from "@/contexts/CatalogContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Dashboard from "./pages/Dashboard";
import Catalogo from "./pages/Catalogo";
import Propostas from "./pages/Propostas";
import NovaProposta from "./pages/NovaProposta";
import PropostaDetalhe from "./pages/PropostaDetalhe";
import EditarProposta from "./pages/EditarProposta";
import PropostaPublica from "./pages/PropostaPublica";
import PropostaExemplo from "./pages/PropostaExemplo";
import Clientes from "./pages/Clientes";
import ClienteDetalhe from "./pages/ClienteDetalhe";
import Agenda from "./pages/Agenda";
import Configuracoes from "./pages/Configuracoes";
import EsqueciSenha from "./pages/EsqueciSenha";
import ResetPassword from "./pages/ResetPassword";
import Upgrade from "./pages/Upgrade";
import Relatorios from "./pages/Relatorios";
import Termos from "./pages/Termos";
import Privacidade from "./pages/Privacidade";
import NotFound from "./pages/NotFound";
import AuthCallback from "./pages/AuthCallback";

const queryClient = new QueryClient();

// Redirect to /auth/callback if OAuth tokens are in URL
function OAuthRedirector({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    const search = window.location.search;
    const path = window.location.pathname;

    // If we have OAuth params and we're NOT already on /auth/callback, redirect there
    if (path !== "/auth/callback" && path !== "/reset-password") {
      // Check if it's a password recovery token
      if (hash.includes("type=recovery")) {
        console.log("OAuthRedirector: Found recovery token, redirecting to /reset-password");
        window.location.href = "/reset-password" + hash;
        return;
      }
      if (hash.includes("access_token") || search.includes("code=")) {
        console.log("OAuthRedirector: Found OAuth params, redirecting to /auth/callback");
        window.location.href = "/auth/callback" + search + hash;
        return;
      }
    }

    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

const App = () => (
  <OAuthRedirector>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <NotificationsProvider>
              <ProposalsProvider>
                <CatalogProvider>
                <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route path="/esqueci-senha" element={<EsqueciSenha />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/termos" element={<Termos />} />
              <Route path="/privacidade" element={<Privacidade />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Public Proposal View (for clients) */}
              <Route path="/p/:id" element={<PropostaPublica />} />
              <Route path="/exemplo" element={<PropostaExemplo />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/propostas" element={<ProtectedRoute><Propostas /></ProtectedRoute>} />
              <Route path="/propostas/nova" element={<ProtectedRoute><NovaProposta /></ProtectedRoute>} />
              <Route path="/propostas/:id" element={<ProtectedRoute><PropostaDetalhe /></ProtectedRoute>} />
              <Route path="/propostas/:id/editar" element={<ProtectedRoute><EditarProposta /></ProtectedRoute>} />
              <Route path="/clientes" element={<ProtectedRoute><Clientes /></ProtectedRoute>} />
              <Route path="/clientes/:id" element={<ProtectedRoute><ClienteDetalhe /></ProtectedRoute>} />
              <Route path="/catalogo" element={<ProtectedRoute><Catalogo /></ProtectedRoute>} />
              <Route path="/agenda" element={<ProtectedRoute><Agenda /></ProtectedRoute>} />
              <Route path="/configuracoes" element={<ProtectedRoute><Configuracoes /></ProtectedRoute>} />
              <Route path="/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />
              <Route path="/upgrade" element={<ProtectedRoute><Upgrade /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
              </CatalogProvider>
              </ProposalsProvider>
            </NotificationsProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </OAuthRedirector>
);

export default App;
