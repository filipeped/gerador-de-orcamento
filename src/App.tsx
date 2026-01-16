import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProposalsProvider } from "@/contexts/ProposalsContext";
import { CatalogProvider } from "@/contexts/CatalogContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { supabase } from "@/lib/supabase";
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
import Clientes from "./pages/Clientes";
import Agenda from "./pages/Agenda";
import Configuracoes from "./pages/Configuracoes";
import EsqueciSenha from "./pages/EsqueciSenha";
import Upgrade from "./pages/Upgrade";
import Termos from "./pages/Termos";
import Privacidade from "./pages/Privacidade";
import NotFound from "./pages/NotFound";
import AuthCallback from "./pages/AuthCallback";

const queryClient = new QueryClient();

// Process OAuth tokens from URL hash before app renders
function OAuthProcessor({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const processOAuth = async () => {
      const hash = window.location.hash;

      if (hash && hash.includes("access_token")) {
        console.log("OAuthProcessor: Found tokens in hash, processing...");

        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          try {
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (error) {
              console.error("OAuthProcessor: setSession error:", error);
            } else {
              console.log("OAuthProcessor: Session set for:", data.session?.user?.email);
              // Clear the hash from URL
              window.history.replaceState(null, "", window.location.pathname);
            }
          } catch (err) {
            console.error("OAuthProcessor: Exception:", err);
          }
        }
      }

      setReady(true);
    };

    processOAuth();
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
  <OAuthProcessor>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <ProposalsProvider>
              <CatalogProvider>
              <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/cadastro" element={<Cadastro />} />
              <Route path="/esqueci-senha" element={<EsqueciSenha />} />
              <Route path="/termos" element={<Termos />} />
              <Route path="/privacidade" element={<Privacidade />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Public Proposal View (for clients) */}
              <Route path="/p/:id" element={<PropostaPublica />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/propostas" element={<ProtectedRoute><Propostas /></ProtectedRoute>} />
              <Route path="/propostas/nova" element={<ProtectedRoute><NovaProposta /></ProtectedRoute>} />
              <Route path="/propostas/:id" element={<ProtectedRoute><PropostaDetalhe /></ProtectedRoute>} />
              <Route path="/propostas/:id/editar" element={<ProtectedRoute><EditarProposta /></ProtectedRoute>} />
              <Route path="/clientes" element={<ProtectedRoute><Clientes /></ProtectedRoute>} />
              <Route path="/catalogo" element={<ProtectedRoute><Catalogo /></ProtectedRoute>} />
              <Route path="/agenda" element={<ProtectedRoute><Agenda /></ProtectedRoute>} />
              <Route path="/configuracoes" element={<ProtectedRoute><Configuracoes /></ProtectedRoute>} />
              <Route path="/upgrade" element={<ProtectedRoute><Upgrade /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
              </CatalogProvider>
            </ProposalsProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </OAuthProcessor>
);

export default App;
