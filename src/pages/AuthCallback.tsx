import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

// Supabase project ref from URL
const SUPABASE_PROJECT_REF = "nnqctrjvtacswjvdgred";
const STORAGE_KEY = `sb-${SUPABASE_PROJECT_REF}-auth-token`;

export default function AuthCallback() {
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleAuth = () => {
      console.log("AuthCallback - URL:", window.location.href);

      // Get tokens from hash
      const hash = window.location.hash;
      if (hash && hash.includes("access_token")) {
        setStatus("Processando tokens...");

        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const expiresAt = hashParams.get("expires_at");
        const expiresIn = hashParams.get("expires_in");

        console.log("AuthCallback - Found tokens:", !!accessToken, !!refreshToken);

        if (accessToken && refreshToken) {
          // Decode JWT to get user info
          try {
            const payload = JSON.parse(atob(accessToken.split('.')[1]));
            console.log("AuthCallback - Token payload:", payload.email);

            // Build session object in Supabase format
            const session = {
              access_token: accessToken,
              refresh_token: refreshToken,
              expires_at: parseInt(expiresAt || "0"),
              expires_in: parseInt(expiresIn || "3600"),
              token_type: "bearer",
              user: {
                id: payload.sub,
                email: payload.email,
                app_metadata: payload.app_metadata,
                user_metadata: payload.user_metadata,
                aud: payload.aud,
                role: payload.role,
              }
            };

            // Store in localStorage (Supabase format)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
            console.log("AuthCallback - Session saved to localStorage");

            setStatus("Login realizado! Redirecionando...");

            // Redirect without hash (clean URL)
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 500);
            return;

          } catch (err) {
            console.error("AuthCallback - Error parsing token:", err);
          }
        }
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
