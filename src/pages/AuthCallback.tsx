import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const processed = useRef(false);

  useEffect(() => {
    // Prevent double processing in React StrictMode
    if (processed.current) return;
    processed.current = true;

    const handleAuth = async () => {
      try {
        // PKCE flow: code comes as query parameter
        const code = searchParams.get("code");

        if (code) {
          console.log("AuthCallback - Found code, exchanging for session...");
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) {
            console.error("Error exchanging code:", exchangeError);
            setError("Erro ao autenticar. Tente novamente.");
            setTimeout(() => navigate("/login"), 2000);
            return;
          }

          if (data.session) {
            console.log("AuthCallback - Session created! Waiting for auth state...");
            // Wait a moment for AuthContext to pick up the session
            setTimeout(() => {
              console.log("AuthCallback - Navigating to dashboard...");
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
          console.log("AuthCallback - Found tokens in hash...");
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error("Error setting session:", sessionError);
            setError("Erro ao autenticar. Tente novamente.");
            setTimeout(() => navigate("/login"), 2000);
            return;
          }

          if (data.session) {
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 500);
            return;
          }
        }

        // Check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          console.log("AuthCallback - Existing session found!");
          window.location.href = "/dashboard";
          return;
        }

        // No auth method worked
        console.log("AuthCallback - No auth data found, URL:", window.location.href);
        setError("Sessão não encontrada. Redirecionando...");
        setTimeout(() => navigate("/login"), 2000);

      } catch (err) {
        console.error("AuthCallback error:", err);
        setError("Erro ao autenticar. Tente novamente.");
        setTimeout(() => navigate("/login"), 2000);
      }
    };

    handleAuth();
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          {error || "Autenticando..."}
        </p>
      </div>
    </div>
  );
}
