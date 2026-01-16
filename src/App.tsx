import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProposalsProvider } from "@/contexts/ProposalsContext";
import { CatalogProvider } from "@/contexts/CatalogContext";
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

const App = () => (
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
);

export default App;
