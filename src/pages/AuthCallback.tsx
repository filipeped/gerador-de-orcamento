import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleAuth = async () => {
      console.log("AuthCallback - URL:", window.location.href);

      // Get tokens from hash
      const hash = window.location.hash;
      if (hash && hash.includes("access_token")) {
        setStatus("Processando tokens...");

        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        console.log("AuthCallback - Found tokens:", !!accessToken, !!refreshToken);

        if (accessToken && refreshToken) {
          // Set session with tokens
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          console.log("AuthCallback - setSession result:", data?.session?.user?.email, error?.message);

          if (data?.session) {
            setStatus("Login realizado! Redirecionando...");
            // Clear hash and redirect
            window.location.replace("/dashboard");
            return;
          }

          if (error) {
            console.error("AuthCallback - setSession error:", error);
            // Even if error, check if session exists
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
              setStatus("Login realizado! Redirecionando...");
              window.location.replace("/dashboard");
              return;
            }
          }
        }
      }

      // Get code from query params (PKCE flow)
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get("code");

      if (code) {
        setStatus("Processando código...");
        console.log("AuthCallback - Found code");

        const { data, error } = await supabase.auth.exchangeCodeForSession(code);

        if (data?.session) {
          setStatus("Login realizado! Redirecionando...");
          window.location.replace("/dashboard");
          return;
        }

        if (error) {
          console.error("AuthCallback - exchangeCode error:", error);
        }
      }

      // Check existing session
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setStatus("Sessão encontrada! Redirecionando...");
        window.location.replace("/dashboard");
        return;
      }

      // Nothing worked
      setStatus("Erro na autenticação. Tente novamente.");
      setHasError(true);
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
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
