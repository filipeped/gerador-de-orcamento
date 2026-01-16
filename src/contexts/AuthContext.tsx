import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { User as SupabaseUser } from "@supabase/supabase-js";

interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
  plan: string;
  company: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Convert Supabase user to our User type
async function getUserData(supabaseUser: SupabaseUser): Promise<User> {
  let profile = null;

  try {
    // Try to get profile from database (user_id is the foreign key to auth.users)
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", supabaseUser.id)
      .single();

    if (!error) {
      profile = data;
    } else {
      console.log("Profile fetch error (normal for new users):", error.message);
    }
  } catch (err) {
    console.log("Profile fetch exception:", err);
  }

  // Get name from profile, user metadata (Google), or email
  const name = profile?.full_name ||
               supabaseUser.user_metadata?.full_name ||
               supabaseUser.user_metadata?.name ||
               supabaseUser.email?.split("@")[0] ||
               "Usuario";

  const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return {
    id: supabaseUser.id,
    name,
    email: supabaseUser.email || "",
    initials,
    plan: "Gratis",
    company: profile?.company_name || "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check current session
    const checkSession = async () => {
      // Skip initial check if on auth callback page (it will handle auth)
      if (window.location.pathname === "/auth/callback") {
        console.log("AuthContext: On callback page, waiting for auth...");
        // Don't set loading to false yet - wait for auth state change
        return;
      }

      try {
        console.log("AuthContext: Checking session...");
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error("AuthContext: Session error:", error);
          setIsLoading(false);
          return;
        }

        console.log("AuthContext: Session check:", session ? session.user.email : "None");

        if (session?.user) {
          try {
            const userData = await getUserData(session.user);
            setUser(userData);
            console.log("AuthContext: User set:", userData.email);
          } catch (err) {
            console.error("AuthContext: getUserData error:", err);
            // Still set a basic user even if profile fetch fails
            setUser({
              id: session.user.id,
              name: session.user.email?.split("@")[0] || "Usuario",
              email: session.user.email || "",
              initials: (session.user.email?.substring(0, 2) || "US").toUpperCase(),
              plan: "Gratis",
              company: "",
            });
          }
        }
      } catch (error) {
        console.error("AuthContext: checkSession error:", error);
      } finally {
        setIsLoading(false);
        console.log("AuthContext: Loading complete");
      }
    };

    checkSession();

    // Listen for auth changes (including OAuth redirects)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("AuthContext: Auth state change:", event, session?.user?.email);

      try {
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
          if (session?.user) {
            const userData = await getUserData(session.user);
            setUser(userData);
          }
        } else if (event === "SIGNED_OUT") {
          setUser(null);
        } else if (event === "INITIAL_SESSION") {
          if (session?.user) {
            const userData = await getUserData(session.user);
            setUser(userData);
          }
        }
      } catch (err) {
        console.error("AuthContext: onAuthStateChange error:", err);
      } finally {
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Translate common errors to Portuguese
        let errorMessage = error.message;
        if (error.message.includes("Invalid login credentials")) {
          errorMessage = "Email ou senha incorretos";
        } else if (error.message.includes("Email not confirmed")) {
          errorMessage = "Confirme seu email antes de fazer login";
        }
        return { success: false, error: errorMessage };
      }

      if (data.user) {
        const userData = await getUserData(data.user);
        setUser(userData);
        return { success: true };
      }

      return { success: false, error: "Erro ao fazer login" };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const register = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            name,
          },
        },
      });

      if (error) {
        let errorMessage = error.message;
        if (error.message.includes("already registered")) {
          errorMessage = "Este email ja esta cadastrado";
        } else if (error.message.includes("Password should be")) {
          errorMessage = "A senha deve ter pelo menos 6 caracteres";
        }
        return { success: false, error: errorMessage };
      }

      if (data.user) {
        // Create or update profile with name
        await supabase
          .from("profiles")
          .upsert({
            id: data.user.id,
            full_name: name
          });

        const userData = await getUserData(data.user);
        setUser(userData);
        return { success: true };
      }

      return { success: false, error: "Erro ao criar conta" };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        register,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
