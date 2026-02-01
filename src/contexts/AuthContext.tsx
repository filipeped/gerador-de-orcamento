import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase, getSupabase, getStoredSession, clearStoredSession, SESSION_STORAGE_KEY, isTokenExpired, refreshSession } from "@/lib/supabase";

interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
  plan: string;
  planStatus: string;
  company: string;
  isAdmin: boolean;
  isInTrial: boolean; // true se está nos primeiros 7 dias (trial ProMax)
  trialEndsAt: string | null; // data que o trial acaba
  phoneVerified: boolean;
}

// Duração do trial em dias
const TRIAL_DAYS = 7;

// Verifica se está no período de trial (7 dias após plan_started_at ou created_at)
function checkIsInTrial(planStartedAt: string | null, createdAt: string | null, plan: string): { isInTrial: boolean; trialEndsAt: string | null } {
  // Só aplica trial para plano free (Basic)
  if (plan !== 'free') {
    return { isInTrial: false, trialEndsAt: null };
  }

  // Usar plan_started_at ou created_at como fallback
  const startDateStr = planStartedAt || createdAt;
  if (!startDateStr) {
    return { isInTrial: true, trialEndsAt: null }; // Sem data, assume novo usuário
  }

  const startDate = new Date(startDateStr);
  const trialEndDate = new Date(startDate);
  trialEndDate.setDate(trialEndDate.getDate() + TRIAL_DAYS);

  const now = new Date();
  const isInTrial = now < trialEndDate;

  return {
    isInTrial,
    trialEndsAt: trialEndDate.toISOString()
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; isAdmin?: boolean }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; error?: string; needsConfirmation?: boolean }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session user from localStorage
interface SessionUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
  };
}

// Convert session user to our User type
async function getUserData(sessionUser: SessionUser): Promise<User> {
  let profile = null;

  try {
    // Try to get profile from database (user_id is the foreign key to auth.users)
    const { data, error } = await getSupabase()
      .from("profiles")
      .select("*")
      .eq("user_id", sessionUser.id)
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
               sessionUser.user_metadata?.full_name ||
               sessionUser.user_metadata?.name ||
               sessionUser.email?.split("@")[0] ||
               "Usuario";

  const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  // Mapear plano para nome amigável
  const planNames: Record<string, string> = {
    free: "Basic",
    essential: "Start",
    pro: "ProMax",
  };

  const userPlan = profile?.plan || "free";
  const trialStatus = checkIsInTrial(profile?.plan_started_at, profile?.created_at, userPlan);

  return {
    id: sessionUser.id,
    name,
    email: sessionUser.email || "",
    initials,
    plan: planNames[userPlan] || "Basic",
    planStatus: profile?.plan_status || "active",
    company: profile?.company_name || "",
    isAdmin: profile?.is_admin || false,
    isInTrial: trialStatus.isInTrial,
    trialEndsAt: trialStatus.trialEndsAt,
    phoneVerified: profile?.phone_verified || false,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check session from localStorage (manual approach - bypasses broken Supabase APIs)
    const checkSession = async () => {
      // Skip check if on auth callback page (it will handle auth)
      if (window.location.pathname === "/auth/callback") {
        console.log("AuthContext: On callback page, skipping check");
        setIsLoading(false);
        return;
      }

      console.log("AuthContext: Checking localStorage session...");
      let session = getStoredSession();

      // Check if token is expired and try to refresh
      if (session && isTokenExpired(session)) {
        console.log("AuthContext: Token expired, attempting refresh...");
        const refreshedSession = await refreshSession();
        if (refreshedSession) {
          session = refreshedSession;
          console.log("AuthContext: Token refreshed successfully");
        } else {
          console.log("AuthContext: Token refresh failed, user needs to re-login");
          setIsLoading(false);
          return;
        }
      }

      if (session?.user) {
        console.log("AuthContext: Found session for:", session.user.email);
        try {
          // Ensure profile exists and get data in single upsert query
          const fullName = session.user.user_metadata?.full_name ||
                          session.user.user_metadata?.name ||
                          session.user.email?.split("@")[0] || "Usuario";

          // Pegar telefone do metadata (salvo durante o cadastro)
          const phoneFromMetadata = session.user.user_metadata?.phone || null;
          console.log("📱 CHECK SESSION - Phone do metadata:", phoneFromMetadata);

          // Check if profile exists first
          let { data: profile } = await getSupabase()
            .from("profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .single();

          // Only create if doesn't exist (preserves is_admin)
          if (!profile) {
            console.log("📱 CHECK SESSION - Perfil NÃO existe, criando com phone:", phoneFromMetadata);
            const { data: newProfile } = await getSupabase()
              .from("profiles")
              .insert({
                user_id: session.user.id,
                full_name: fullName,
                phone: phoneFromMetadata,
              })
              .select("*")
              .single();
            profile = newProfile;
          } else if (!profile.phone && phoneFromMetadata) {
            // Se perfil existe mas não tem telefone, atualizar
            console.log("📱 CHECK SESSION - Perfil existe SEM phone, atualizando com:", phoneFromMetadata);
            await getSupabase()
              .from("profiles")
              .update({ phone: phoneFromMetadata })
              .eq("user_id", session.user.id);
            profile.phone = phoneFromMetadata;
          } else {
            console.log("📱 CHECK SESSION - Perfil já tem phone:", profile.phone);
          }


          // Novos usuários: 7 dias trial (tudo liberado), depois Basic (2 propostas/mês)
          // Se quiser mais, paga Start ou ProMax
          if (profile && profile.plan === 'free' && !profile.plan_started_at) {
            const { error: setupError } = await getSupabase()
              .from("profiles")
              .update({
                plan: 'free', // Basic grátis
                plan_status: 'active',
                plan_started_at: new Date().toISOString(),
                show_tour: true,
              })
              .eq("user_id", session.user.id);

            if (!setupError) {
              profile.plan = 'free';
              profile.plan_status = 'active';
              console.log("✅ Plano Basic ativado para:", session.user.email);
            }
          }

          // Build user data from profile (avoiding extra query)
          const name = profile?.full_name || fullName;
          const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
          const planNames: Record<string, string> = { free: "Basic", essential: "Start", pro: "ProMax" };
          const userPlan = profile?.plan || "free";
          const trialStatus = checkIsInTrial(profile?.plan_started_at, profile?.created_at, userPlan);

          setUser({
            id: session.user.id,
            name,
            email: session.user.email || "",
            initials,
            plan: planNames[userPlan] || "Basic",
            planStatus: profile?.plan_status || "active",
            company: profile?.company_name || "",
            isAdmin: profile?.is_admin || false,
            isInTrial: trialStatus.isInTrial,
            trialEndsAt: trialStatus.trialEndsAt,
            phoneVerified: profile?.phone_verified || false,
          });
          console.log("AuthContext: User loaded:", session.user.email, "| Trial:", trialStatus.isInTrial);
        } catch (err) {
          console.error("AuthContext: getUserData error:", err);
          // Still set basic user (assume in trial for new users)
          setUser({
            id: session.user.id,
            name: session.user.email?.split("@")[0] || "Usuario",
            email: session.user.email || "",
            initials: (session.user.email?.substring(0, 2) || "US").toUpperCase(),
            plan: "Basic",
            planStatus: "active",
            company: "",
            isAdmin: false,
            isInTrial: true,
            trialEndsAt: null,
            phoneVerified: false,
          });
        }
      } else {
        console.log("AuthContext: No session found");
      }

      setIsLoading(false);
    };

    checkSession();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string; isAdmin?: boolean }> => {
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
          errorMessage = "Confirme seu email antes de fazer login. Verifique sua caixa de entrada e spam.";
        } else if (error.message.includes("Too many requests")) {
          errorMessage = "Muitas tentativas. Aguarde alguns minutos.";
        } else if (error.message.includes("User not found")) {
          errorMessage = "Usuario nao encontrado";
        } else if (error.message.includes("network")) {
          errorMessage = "Erro de conexao. Verifique sua internet.";
        }
        return { success: false, error: errorMessage };
      }

      if (data.user && data.session) {
        // Save session to localStorage manually
        const sessionData = {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
          expires_in: data.session.expires_in,
          token_type: data.session.token_type,
          user: data.user,
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));

        // Upsert profile and get data in single query
        const fullName = data.user.user_metadata?.full_name ||
                        data.user.user_metadata?.name ||
                        data.user.email?.split("@")[0] || "Usuario";

        // Pegar telefone do metadata (salvo no cadastro)
        const phoneFromMetadata = data.user.user_metadata?.phone || null;
        console.log("📱 LOGIN - Phone do metadata:", phoneFromMetadata, "| Metadata:", data.user.user_metadata);

        // Check if profile exists first (preserves is_admin)
        let { data: profile } = await getSupabase()
          .from("profiles")
          .select("*")
          .eq("user_id", data.user.id)
          .single();

        // Only create if doesn't exist
        if (!profile) {
          console.log("📱 LOGIN - Perfil NÃO existe, criando com phone:", phoneFromMetadata);
          const { data: newProfile } = await getSupabase()
            .from("profiles")
            .insert({
              user_id: data.user.id,
              full_name: fullName,
              phone: phoneFromMetadata,
            })
            .select("*")
            .single();
          profile = newProfile;
        } else if (!profile.phone && phoneFromMetadata) {
          // Se perfil existe mas não tem telefone, atualizar
          console.log("📱 LOGIN - Perfil existe SEM phone, atualizando com:", phoneFromMetadata);
          await getSupabase()
            .from("profiles")
            .update({ phone: phoneFromMetadata })
            .eq("user_id", data.user.id);
          profile.phone = phoneFromMetadata;
        } else {
          console.log("📱 LOGIN - Perfil já tem phone:", profile.phone);
        }

        // Build user data from profile directly
        const name = profile?.full_name || fullName;
        const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
        const planNames: Record<string, string> = { free: "Basic", essential: "Start", pro: "ProMax" };
        const userPlan = profile?.plan || "free";
        const trialStatus = checkIsInTrial(profile?.plan_started_at, profile?.created_at, userPlan);

        const isAdmin = profile?.is_admin || false;
        setUser({
          id: data.user.id,
          name,
          email: data.user.email || "",
          initials,
          plan: planNames[userPlan] || "Basic",
          planStatus: profile?.plan_status || "active",
          company: profile?.company_name || "",
          isAdmin,
          isInTrial: trialStatus.isInTrial,
          trialEndsAt: trialStatus.trialEndsAt,
          phoneVerified: profile?.phone_verified || false,
        });
        console.log("📱 LOGIN - Trial status:", trialStatus.isInTrial);
        return { success: true, isAdmin };
      }

      return { success: false, error: "Erro ao fazer login" };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  };

  const logout = useCallback(async () => {
    clearStoredSession();
    setUser(null);
  }, []);

  const register = async (name: string, email: string, password: string, phone?: string): Promise<{ success: boolean; error?: string; needsConfirmation?: boolean }> => {
    console.log("📱 CADASTRO - Phone recebido:", phone);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            name,
            phone: phone || "",
          },
        },
      });

      if (error) {
        let errorMessage = error.message;
        if (error.message.includes("already registered")) {
          errorMessage = "Este email ja esta cadastrado";
        } else if (error.message.includes("Password should be")) {
          errorMessage = "A senha deve ter pelo menos 6 caracteres";
        } else if (error.message.includes("Invalid email")) {
          errorMessage = "Email invalido";
        } else if (error.message.includes("rate limit") || error.message.includes("Too many")) {
          errorMessage = "Muitas tentativas. Aguarde alguns minutos.";
        } else if (error.message.includes("security purposes")) {
          errorMessage = "Aguarde alguns segundos antes de tentar novamente.";
        }
        return { success: false, error: errorMessage };
      }

      // User created but needs email confirmation
      if (data.user && !data.session) {
        // Telefone já está salvo no user_metadata durante o signUp
        // O RLS bloqueia update sem sessão, então vamos confiar no metadata
        // No login, o telefone será recuperado do metadata e salvo no perfil
        console.log("📱 CADASTRO - Confirmação necessária. Phone salvo no metadata:", phone);
        console.log("📱 CADASTRO - User metadata:", data.user.user_metadata);

        return { success: true, needsConfirmation: true };
      }

      if (data.user && data.session) {
        // Save session to localStorage manually
        const sessionData = {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
          expires_in: data.session.expires_in,
          token_type: data.session.token_type,
          user: data.user,
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));

        // Create or update profile with name and phone
        // Se forneceu telefone, marcar como verificado (não mostra modal)
        // Se não forneceu, phone_verified=false (mostra modal opcional)
        await getSupabase()
          .from("profiles")
          .upsert({
            user_id: data.user.id,
            full_name: name,
            phone: phone || null,
            phone_verified: !!phone,
          }, { onConflict: "user_id" });

        const userData = await getUserData(data.user);
        setUser(userData);
        return { success: true };
      }

      return { success: false, error: "Erro ao criar conta" };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  };

  const resetPassword = useCallback(async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        let errorMessage = error.message;
        if (error.message.includes("rate limit") || error.message.includes("security purposes")) {
          errorMessage = "Aguarde alguns segundos antes de tentar novamente.";
        } else if (error.message.includes("User not found")) {
          errorMessage = "Email nao encontrado";
        } else if (error.message.includes("Invalid email")) {
          errorMessage = "Email invalido";
        }
        return { success: false, error: errorMessage };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: "Erro de conexao. Tente novamente." };
    }
  }, []);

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
