import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Listen for auth state change (this will fire when OAuth completes)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("AuthCallback - Auth event:", event, "Session:", !!session);

        if (event === "SIGNED_IN" && session) {
          // Successfully signed in, redirect to dashboard
          navigate("/dashboard", { replace: true });
        } else if (event === "SIGNED_OUT") {
          navigate("/login", { replace: true });
        }
      }
    );

    // Also check if there's already a session (in case the event already fired)
    const checkExistingSession = async () => {
      // Get hash params from URL (OAuth tokens come in the hash)
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");

      if (accessToken && refreshToken) {
        // Set the session manually from URL tokens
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
        navigate("/dashboard", { replace: true });
      } else {
        // Wait a bit more for the auth state change
        setTimeout(async () => {
          const { data: { session: s } } = await supabase.auth.getSession();
          if (s) {
            navigate("/dashboard", { replace: true });
          } else {
            setError("Sessão não encontrada. Redirecionando...");
            setTimeout(() => navigate("/login"), 2000);
          }
        }, 2000);
      }
    };

    checkExistingSession();

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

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
