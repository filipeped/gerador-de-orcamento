import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Phone, Lock, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const hasTracked = useRef(false);

  const from = location.state?.from?.pathname || "/propostas";

  // 🎯 Tracking: PageView + ViewContent
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView().then((success) => {
        console.log('📄 Login: PageView tracked:', success);
      });
      const timer = setTimeout(() => trackViewContent(), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/propostas", { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Erro ao entrar com Google. Tente novamente.");
    }
  };

  // Detectar se input é telefone (só dígitos, parênteses, espaços, hífens)
  const isPhoneInput = (value: string) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 13 && /^[\d\s()+-]+$/.test(value.trim());
  };

  // Normalizar telefone para formato padrão (11 dígitos)
  // Aceita: +55 47 98913-6827, 5547989136827, 47 8913-6827, etc.
  const normalizePhone = (value: string): string => {
    // Remove TUDO que não é número
    let digits = value.replace(/\D/g, '');

    // Remove 55 do início se presente
    if (digits.startsWith('55')) {
      digits = digits.slice(2);
    }

    // Se tem 10 dígitos (sem o 9), adiciona o 9 após DDD
    if (digits.length === 10) {
      digits = digits.slice(0, 2) + '9' + digits.slice(2);
    }

    // Se ainda tem 11 dígitos, está ok
    // Se tem mais ou menos, retorna como está (a validação vai pegar)
    return digits;
  };

  // Buscar email real pelo telefone (para contas com email real)
  const findEmailByPhone = async (phone: string): Promise<string | null> => {
    try {
      const normalized = normalizePhone(phone);

      // Gerar variações do telefone para busca
      const variations = [
        normalized,                                    // 47989136827
        '55' + normalized,                             // 5547989136827
        normalized.slice(0, 2) + normalized.slice(3),  // 4789136827 (sem 9)
        '55' + normalized.slice(0, 2) + normalized.slice(3), // 554789136827
      ];

      // Buscar na API
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'find-email-by-phone',
          phone: normalized,
          variations
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.email) {
          console.log('📱 Email encontrado pelo telefone:', data.email);
          return data.email;
        }
      }
    } catch (error) {
      console.error('Erro ao buscar email por telefone:', error);
    }
    return null;
  };

  // Converter telefone para email interno
  const getLoginEmail = async (input: string): Promise<string> => {
    if (isPhoneInput(input)) {
      const normalized = normalizePhone(input);
      console.log('📱 Login telefone:', input, '→', normalized);

      // Primeiro tenta encontrar email real pelo telefone
      const realEmail = await findEmailByPhone(input);
      if (realEmail) {
        return realEmail;
      }

      // Fallback: email gerado pelo telefone (para contas sem email)
      return `${normalized}@jardinei.app`;
    }
    return input;
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = "WhatsApp ou e-mail e obrigatorio";
    } else if (!isPhoneInput(email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "WhatsApp ou e-mail invalido";
    }

    if (!password) {
      newErrors.password = "Senha e obrigatoria";
    } else if (password.length < 6) {
      newErrors.password = "Senha deve ter pelo menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    // Buscar email (pode ser async se for telefone)
    const loginEmail = await getLoginEmail(email);
    const result = await login(loginEmail, password);

    if (result.success) {
      toast.success("Login realizado com sucesso!");
      // Admin vai direto pro painel admin
      if (result.isAdmin) {
        navigate("/admin", { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } else {
      toast.error(result.error || "Erro ao fazer login. Tente novamente.");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/">
            <Logo size="lg" />
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/80 p-8 animate-card-in">
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-8">
            Entrar na sua conta
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* WhatsApp ou Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-neutral-500">WhatsApp ou E-mail</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <Input
                  id="email"
                  type="text"
                  placeholder="(11) 99999-9999"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.email ? "border-red-500" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-medium text-neutral-500">Senha</label>
                <Link
                  to="/esqueci-senha"
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                >
                  Esqueci minha senha
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="********"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  className={`pl-10 pr-10 h-12 rounded-xl border-neutral-200 text-base ${errors.password ? "border-red-500" : ""}`}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-white text-xs text-neutral-400">ou</span>
            </div>
          </div>

          {/* Google Login */}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 border border-neutral-200 hover:bg-neutral-50 active:bg-neutral-100 active:scale-[0.98] rounded-full text-sm font-medium transition-all flex items-center justify-center gap-2 touch-feedback"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continuar com Google
          </button>

          {/* Sign up link */}
          <p className="text-center text-xs text-neutral-500 mt-6">
            Nao tem conta?{" "}
            <Link to="/cadastro" className="text-primary font-medium hover:text-primary/80">
              Cadastre-se gratis
            </Link>
          </p>
        </div>

        {/* Back to home */}
        <p className="text-center text-xs text-neutral-400 mt-6">
          <Link to="/" className="hover:text-neutral-600">
            Voltar para o site
          </Link>
        </p>
      </div>
    </div>
  );
}
