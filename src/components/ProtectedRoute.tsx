import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const [waiting, setWaiting] = useState(true);

  // Check if URL has OAuth tokens/code that need processing
  const hasAuthParams = window.location.hash.includes("access_token") ||
                        window.location.search.includes("code=");

  useEffect(() => {
    // If there are auth params in URL, wait longer for processing
    const delay = hasAuthParams ? 4000 : 2000;

    const timer = setTimeout(() => {
      setWaiting(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [hasAuthParams]);

  console.log("ProtectedRoute:", { isLoading, isAuthenticated, user: user?.email, waiting, hasAuthParams });

  // Still loading or waiting for auth params to be processed
  if (isLoading || (waiting && hasAuthParams)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("ProtectedRoute: Not authenticated, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
