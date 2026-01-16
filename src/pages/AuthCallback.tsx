import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);
  const processed = useRef(false);

  useEffect(() => {
    // Prevent double processing in React StrictMode
    if (processed.current) return;
    processed.current = true;

    const handleAuth = async () => {
      try {
        // Check for error from OAuth provider
        const errorParam = searchParams.get("error");
        const errorDescription = searchParams.get("error_description");

        if (errorParam) {
          console.error("OAuth error:", errorParam, errorDescription);
          setStatus(`Erro: ${errorDescription || errorParam}`);
          setHasError(true);
          setTimeout(() => navigate("/login"), 3000);
          return;
        }

        // PKCE flow: code comes as query parameter
        const code = searchParams.get("code");

        if (code) {
          setStatus("Processando autenticação...");
          console.log("AuthCallback - Found code:", code.substring(0, 20) + "...");

          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) {
            console.error("Error exchanging code:", exchangeError);
            setStatus(`Erro: ${exchangeError.message}`);
            setHasError(true);
            setTimeout(() => navigate("/login"), 3000);
            return;
          }

          if (data.session) {
            setStatus("Login realizado! Redirecionando...");
            console.log("AuthCallback - Session created for:", data.session.user.email);
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 500);
            return;
          }
        }

        // Implicit flow: tokens come in hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          setStatus("Processando tokens...");
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error("Error setting session:", sessionError);
            setStatus(`Erro: ${sessionError.message}`);
            setHasError(true);
            setTimeout(() => navigate("/login"), 3000);
            return;
          }

          if (data.session) {
            setStatus("Login realizado! Redirecionando...");
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 500);
            return;
          }
        }

        // Check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setStatus("Sessão encontrada! Redirecionando...");
          window.location.href = "/dashboard";
          return;
        }

        // No auth method worked - show debug info
        const fullUrl = window.location.href;
        console.log("AuthCallback - No auth data found");
        console.log("URL:", fullUrl);
        console.log("Search params:", Object.fromEntries(searchParams));
        console.log("Hash:", window.location.hash);

        setStatus("Nenhum dado de autenticação encontrado");
        setHasError(true);
        setTimeout(() => navigate("/login"), 3000);

      } catch (err) {
        console.error("AuthCallback error:", err);
        setStatus(`Erro: ${err instanceof Error ? err.message : "Erro desconhecido"}`);
        setHasError(true);
        setTimeout(() => navigate("/login"), 3000);
      }
    };

    handleAuth();
  }, [navigate, searchParams]);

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
