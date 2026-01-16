import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);
  const processed = useRef(false);

  useEffect(() => {
    // Prevent double execution
    if (processed.current) return;
    processed.current = true;

    const handleAuth = async () => {
      try {
        // Get code from URL
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get("code");

        console.log("AuthCallback - URL:", window.location.href);
        console.log("AuthCallback - Code:", code ? "found" : "not found");

        if (code) {
          setStatus("Processando login...");

          // Exchange code for session
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);

          console.log("AuthCallback - Exchange result:", data?.session ? "success" : "no session", error);

          if (error) {
            console.error("Exchange error:", error);
            setStatus(`Erro: ${error.message}`);
            setHasError(true);
            setTimeout(() => window.location.href = "/login", 3000);
            return;
          }

          if (data.session) {
            setStatus("Login realizado! Redirecionando...");
            console.log("AuthCallback - Session user:", data.session.user.email);
            // Small delay to ensure session is stored
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 500);
            return;
          }
        }

        // Check for tokens in hash (implicit flow)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken) {
          setStatus("Processando tokens...");
          console.log("AuthCallback - Found access_token in hash");

          if (refreshToken) {
            // Manually set the session
            const { data, error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            console.log("AuthCallback - setSession result:", data?.session ? "success" : "failed", error);

            if (data?.session) {
              setStatus("Login realizado! Redirecionando...");
              setTimeout(() => {
                window.location.href = "/dashboard";
              }, 500);
              return;
            }

            if (error) {
              console.error("setSession error:", error);
              // Ignore abort errors - try to continue
              if (error.message.includes("abort")) {
                console.log("Ignoring abort error, checking session...");
                const { data: { session: checkSession } } = await supabase.auth.getSession();
                if (checkSession) {
                  setStatus("Login realizado! Redirecionando...");
                  window.location.href = "/dashboard";
                  return;
                }
              }
              setStatus(`Erro: ${error.message}`);
              setHasError(true);
              setTimeout(() => window.location.href = "/login", 3000);
              return;
            }
          }
        }

        // Check existing session
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
          setStatus("Sessão encontrada! Redirecionando...");
          window.location.href = "/dashboard";
          return;
        }

        // No auth data found
        setStatus("Erro na autenticação. Redirecionando...");
        setHasError(true);
        setTimeout(() => window.location.href = "/login", 2000);

      } catch (err) {
        console.error("AuthCallback error:", err);
        setStatus(`Erro: ${err instanceof Error ? err.message : "Erro desconhecido"}`);
        setHasError(true);
        setTimeout(() => window.location.href = "/login", 3000);
      }
    };

    handleAuth();
  }, []);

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
