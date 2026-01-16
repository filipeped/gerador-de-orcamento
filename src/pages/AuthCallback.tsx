import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleAuth = async () => {
      try {
        setStatus("Verificando sessão...");

        // Wait a moment for Supabase to process the OAuth callback
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Check if session was created
        const { data: { session }, error } = await supabase.auth.getSession();

        console.log("AuthCallback - Session check:", session ? session.user.email : "none", "Error:", error);

        if (error) {
          console.error("Session error:", error);
          setStatus(`Erro: ${error.message}`);
          setHasError(true);
          setTimeout(() => navigate("/login"), 3000);
          return;
        }

        if (session) {
          setStatus("Login realizado! Redirecionando...");
          // Use replace to avoid back button issues
          window.location.replace("/dashboard");
          return;
        }

        // No session found - wait and try again
        setStatus("Aguardando autenticação...");
        await new Promise(resolve => setTimeout(resolve, 2000));

        const { data: { session: retrySession } } = await supabase.auth.getSession();

        if (retrySession) {
          setStatus("Login realizado! Redirecionando...");
          window.location.replace("/dashboard");
          return;
        }

        // Still no session
        setStatus("Sessão não encontrada. Redirecionando...");
        setHasError(true);
        setTimeout(() => navigate("/login"), 2000);

      } catch (err) {
        console.error("AuthCallback error:", err);
        setStatus(`Erro: ${err instanceof Error ? err.message : "Erro desconhecido"}`);
        setHasError(true);
        setTimeout(() => navigate("/login"), 3000);
      }
    };

    handleAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-4">
        {!hasError && <Loader2 className="w-8 h-8 animate-spin text-primary" />}
        <p className={`text-center px-4 ${hasError ? "text-destructive" : "text-muted-foreground"}`}>
          {status}
        </p>
      </div>
    </div>
  );
}
