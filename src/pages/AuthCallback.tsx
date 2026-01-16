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
          try {
            console.log("AuthCallback - Calling setSession...");

            // Set session with tokens (with timeout)
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Timeout")), 10000)
            );

            const sessionPromise = supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            const result = await Promise.race([sessionPromise, timeoutPromise]) as any;
            const { data, error } = result;

            console.log("AuthCallback - setSession result:", data?.session?.user?.email, error?.message);

            if (data?.session) {
              setStatus("Login realizado! Redirecionando...");
              window.location.replace("/dashboard");
              return;
            }

            if (error) {
              console.error("AuthCallback - setSession error:", error);
            }
          } catch (err: any) {
            console.error("AuthCallback - setSession exception:", err?.message);

            // Try checking session anyway
            try {
              const { data: { session } } = await supabase.auth.getSession();
              if (session) {
                console.log("AuthCallback - Found session after error");
                setStatus("Login realizado! Redirecionando...");
                window.location.replace("/dashboard");
                return;
              }
            } catch (e) {
              console.error("AuthCallback - getSession also failed:", e);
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

        try {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);

          if (data?.session) {
            setStatus("Login realizado! Redirecionando...");
            window.location.replace("/dashboard");
            return;
          }

          if (error) {
            console.error("AuthCallback - exchangeCode error:", error);
          }
        } catch (err) {
          console.error("AuthCallback - exchangeCode exception:", err);
        }
      }

      // Check existing session
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setStatus("Sessão encontrada! Redirecionando...");
          window.location.replace("/dashboard");
          return;
        }
      } catch (err) {
        console.error("AuthCallback - getSession exception:", err);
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
