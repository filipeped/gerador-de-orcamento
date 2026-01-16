import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuth = async () => {
      try {
        // PKCE flow: code comes as query parameter
        const code = searchParams.get("code");

        if (code) {
          console.log("AuthCallback - Found code, exchanging for session...");
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);

          if (error) {
            console.error("Error exchanging code:", error);
            setError("Erro ao autenticar. Tente novamente.");
            setTimeout(() => navigate("/login"), 2000);
            return;
          }

          if (data.session) {
            console.log("AuthCallback - Session created successfully!");
            navigate("/dashboard", { replace: true });
            return;
          }
        }

        // Implicit flow: tokens come in hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          console.log("AuthCallback - Found tokens in hash...");
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error("Error setting session:", error);
            setError("Erro ao autenticar. Tente novamente.");
            setTimeout(() => navigate("/login"), 2000);
            return;
          }

          if (data.session) {
            navigate("/dashboard", { replace: true });
            return;
          }
        }

        // Check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          console.log("AuthCallback - Existing session found!");
          navigate("/dashboard", { replace: true });
          return;
        }

        // No auth method worked
        console.log("AuthCallback - No auth data found");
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
