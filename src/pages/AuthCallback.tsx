import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const handleAuth = async () => {
      console.log("AuthCallback - Starting auth process");
      console.log("AuthCallback - URL:", window.location.href);

      // Wait for Supabase to auto-process the URL (it has detectSessionInUrl: true)
      if (isMounted) setStatus("Processando...");

      // Listen for auth state change
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        console.log("AuthCallback - Auth event:", event, session?.user?.email);

        if (event === "SIGNED_IN" && session) {
          if (isMounted) setStatus("Login realizado! Redirecionando...");
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 500);
        }
      });

      // Give Supabase time to process the URL tokens/code
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Check if we have a session now
      const { data: { session } } = await supabase.auth.getSession();
      console.log("AuthCallback - Session after wait:", session?.user?.email || "none");

      if (session) {
        if (isMounted) setStatus("Login realizado! Redirecionando...");
        window.location.href = "/dashboard";
        return;
      }

      // Still no session after 2s - try a bit more
      await new Promise(resolve => setTimeout(resolve, 2000));

      const { data: { session: retrySession } } = await supabase.auth.getSession();

      if (retrySession) {
        if (isMounted) setStatus("Login realizado! Redirecionando...");
        window.location.href = "/dashboard";
        return;
      }

      // No session found
      if (isMounted) {
        setStatus("Não foi possível completar o login. Redirecionando...");
        setHasError(true);
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      }

      return () => {
        subscription.unsubscribe();
      };
    };

    handleAuth();

    return () => {
      isMounted = false;
    };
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
