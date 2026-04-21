import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  User,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  ArrowRight,
  Crown,
  Check,
  Users,
  Zap,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { trackPageView, trackInitiateCheckout } from "@/services/metaPixel";

// Configuração dos planos (sincronizado com /api/create-payment.js)
const PLAN_CONFIG = {
  pro: {
    key: "pro",
    period: "annual",
    name: "Anual",
    price: "R$ 67",
    priceNote: "/mês",
    totalNote: "Cobrado R$ 804/ano · economia de R$ 360",
    features: [
      "Tudo do Mensal sem limites",
      "Propostas e clientes ilimitados",
      "Catálogo completo de 800+ plantas",
      "Suporte prioritário no WhatsApp",
    ],
    badge: "Mais Escolhido",
  },
  essential: {
    key: "essential",
    period: "monthly",
    name: "Mensal",
    price: "R$ 97",
    priceNote: "/mês",
    totalNote: "Cancele quando quiser",
    features: [
      "Propostas profissionais com sua marca",
      "Cliente aprova pelo celular",
      "Notificação quando cliente abrir",
      "30 propostas por mês",
    ],
    badge: null,
  },
} as const;

// Formatadores
function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
  }
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
}

function formatCpfCnpj(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digits
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

// Validação real de CPF com dígitos verificadores
function isValidCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false; // 111.111.111-11 etc
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let d1 = 11 - (sum % 11);
  if (d1 >= 10) d1 = 0;
  if (d1 !== parseInt(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  let d2 = 11 - (sum % 11);
  if (d2 >= 10) d2 = 0;
  return d2 === parseInt(digits[10]);
}

// Validação real de CNPJ com dígitos verificadores
function isValidCNPJ(cnpj: string): boolean {
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  const calc = (base: string, weights: number[]) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) sum += parseInt(base[i]) * weights[i];
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const d1 = calc(digits.slice(0, 12), w1);
  if (d1 !== parseInt(digits[12])) return false;
  const d2 = calc(digits.slice(0, 13), w2);
  return d2 === parseInt(digits[13]);
}

function isValidCpfOrCnpj(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 11) return isValidCPF(digits);
  if (digits.length === 14) return isValidCNPJ(digits);
  return false;
}

// Fetch com retry + timeout (robustez no pagamento)
async function fetchWithRetry(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
  maxAttempts = 3
): Promise<Response> {
  const { timeoutMs = 30000, ...rest } = options;
  let lastError: Error = new Error("Falha desconhecida");
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...rest, signal: controller.signal });
      clearTimeout(timer);
      // Retry em 5xx ou network error — 4xx é erro de validação, não retry
      if (res.status >= 500 && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err as Error;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
  }
  throw lastError;
}

// Mapeia erros conhecidos do Asaas / backend para mensagens amigáveis
function humanizeError(raw: string | undefined): string {
  if (!raw) return "Algo deu errado. Tente novamente em alguns segundos.";
  const msg = raw.toLowerCase();
  if (msg.includes("cpf") || msg.includes("cnpj")) {
    return "CPF ou CNPJ inválido. Confere os números e tenta de novo.";
  }
  if (msg.includes("email")) return "E-mail inválido ou já cadastrado. Tenta entrar ou usar outro.";
  if (msg.includes("senha") || msg.includes("password")) return "Senha fraca. Use pelo menos 8 caracteres.";
  if (msg.includes("network") || msg.includes("failed to fetch") || msg.includes("aborted")) {
    return "Sem conexão. Verifica sua internet e tenta de novo.";
  }
  if (msg.includes("timeout")) return "Conexão lenta. Tenta de novo em alguns segundos.";
  return raw;
}

const DRAFT_KEY = "jardinei_checkout_draft";

export default function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, login, isAuthenticated, user } = useAuth();

  // Plano a partir da URL (default: pro)
  const planParam = (searchParams.get("plan") || "pro") as keyof typeof PLAN_CONFIG;
  const plan = PLAN_CONFIG[planParam] || PLAN_CONFIG.pro;

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");

  const [formData, setFormData] = useState(() => {
    // Auto-recover rascunho do localStorage (form crash / refresh)
    if (typeof window !== "undefined") {
      try {
        const draft = localStorage.getItem(DRAFT_KEY);
        if (draft) {
          const parsed = JSON.parse(draft);
          return { ...parsed, password: "", acceptTerms: false }; // nunca persiste senha/termos
        }
      } catch { /* ignore */ }
    }
    return {
      name: "",
      email: "",
      phone: "",
      cpfCnpj: "",
      password: "",
      acceptTerms: false,
    };
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const hasTracked = useRef(false);
  const submitLockRef = useRef(false); // previne double-submit

  // Auto-save rascunho (sem senha) sempre que muda
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const { password, acceptTerms, ...safe } = formData;
      if (safe.name || safe.email || safe.phone || safe.cpfCnpj) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
      }
    } catch { /* ignore */ }
  }, [formData.name, formData.email, formData.phone, formData.cpfCnpj]);

  // Tracking PageView + InitiateCheckout
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
      // InitiateCheckout com dados do plano selecionado
      const planValue = plan.key === "pro" ? 804 : 97;
      trackInitiateCheckout({
        planId: plan.key,
        planName: plan.name,
        value: planValue,
        currency: "BRL",
      });
    }
  }, [plan.key, plan.name]);

  // Se já estiver logado, redireciona pro upgrade com o plano selecionado
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(`/upgrade?plan=${plan.key}&autopay=1`);
    }
  }, [isAuthenticated, user, navigate, plan.key]);

  // Validações em tempo real
  const isNameValid = formData.name.trim().split(/\s+/).length >= 2 && formData.name.trim().length >= 5;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim());
  const isPhoneValid = formData.phone.replace(/\D/g, "").length >= 10;
  const isCpfCnpjValid = isValidCpfOrCnpj(formData.cpfCnpj); // ✅ validação real com dígitos verificadores
  const isPasswordValid = formData.password.length >= 8;

  // Auto-detect CPF vs CNPJ pra UI dinâmica
  const cpfCnpjDigitCount = formData.cpfCnpj.replace(/\D/g, "").length;
  const cpfCnpjType: "cpf" | "cnpj" | "none" =
    cpfCnpjDigitCount === 0 ? "none" : cpfCnpjDigitCount > 11 ? "cnpj" : "cpf";

  // Força da senha: 0 (vazia) → 1 (fraca) → 2 (boa) → 3 (forte)
  const passwordStrength = (() => {
    const p = formData.password;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
    return Math.max(1, score);
  })();

  const isFormValid =
    isNameValid && isEmailValid && isPhoneValid && isCpfCnpjValid && isPasswordValid && formData.acceptTerms;

  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    if (!isNameValid) {
      newErrors.name = "Informe seu nome e sobrenome";
    }
    if (!isEmailValid) {
      newErrors.email = "E-mail inválido — verifica se tá certo";
    }
    if (!isPhoneValid) {
      newErrors.phone = "Telefone inválido (com DDD)";
    }
    const digits = formData.cpfCnpj.replace(/\D/g, "");
    if (digits.length === 0) {
      newErrors.cpfCnpj = "Informe seu CPF ou CNPJ";
    } else if (digits.length !== 11 && digits.length !== 14) {
      newErrors.cpfCnpj = "CPF tem 11 dígitos, CNPJ tem 14";
    } else if (!isCpfCnpjValid) {
      newErrors.cpfCnpj = digits.length === 11 ? "CPF inválido — confere os números" : "CNPJ inválido — confere os números";
    }
    if (!isPasswordValid) {
      newErrors.password = "Senha precisa ter no mínimo 8 caracteres";
    }
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Aceite os termos pra continuar";
    }

    setErrors(newErrors);

    // Auto-scroll pro primeiro erro
    if (Object.keys(newErrors).length > 0) {
      const firstErrorId = Object.keys(newErrors)[0];
      setTimeout(() => {
        document.getElementById(firstErrorId)?.focus();
        document.getElementById(firstErrorId)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitLockRef.current) return; // previne double-click
    if (!validateForm()) return;

    submitLockRef.current = true;
    setIsLoading(true);
    try {
      const email = formData.email.trim().toLowerCase();
      const phoneDigits = formData.phone.replace(/\D/g, "");
      const cpfCnpjDigits = formData.cpfCnpj.replace(/\D/g, "");

      // 1. Criar conta no Supabase (se email já existe, tenta login)
      setLoadingStep("Criando sua conta...");
      const registerResult = await register(
        formData.name.trim(),
        email,
        formData.password,
        phoneDigits
      );

      let userId: string | null = null;

      if (registerResult.success) {
        if (registerResult.needsConfirmation) {
          try {
            await fetchWithRetry("/api/verify-phone", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "confirm-user", email, phone: phoneDigits }),
              timeoutMs: 15000,
            }, 2);
          } catch (err) {
            console.warn("Erro ao auto-confirmar, tentando login:", err);
          }
        }
        const loginResult = await login(email, formData.password);
        if (!loginResult.success) {
          toast.error("Conta criada, mas erro ao entrar. Tenta fazer login manualmente.");
          submitLockRef.current = false;
          navigate("/login");
          return;
        }
      } else if (registerResult.error?.toLowerCase().includes("já") || registerResult.error?.toLowerCase().includes("exist")) {
        const loginResult = await login(email, formData.password);
        if (!loginResult.success) {
          setErrors({
            email: "Este e-mail já tem conta. Use a senha correta ou outro e-mail.",
          });
          submitLockRef.current = false;
          setIsLoading(false);
          return;
        }
      } else {
        toast.error(humanizeError(registerResult.error));
        submitLockRef.current = false;
        setIsLoading(false);
        return;
      }

      // 2. Pegar o user_id da sessão
      const {
        data: { session },
      } = await supabase.auth.getSession();
      userId = session?.user?.id || null;

      if (!userId) {
        toast.error("Sessão não iniciou. Tenta fazer login.");
        submitLockRef.current = false;
        navigate("/login");
        return;
      }

      // 3. Salvar CPF/CNPJ e telefone no profile
      setLoadingStep("Preparando pagamento...");
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            user_id: userId,
            full_name: formData.name.trim(),
            phone: phoneDigits,
            cnpj: cpfCnpjDigits,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );
      if (profileError) {
        console.error("Erro ao salvar profile:", profileError);
        // Não aborta — fluxo continua, mas loga
      }

      // 4. Criar pagamento no Asaas com retry + timeout
      setLoadingStep("Gerando link de pagamento...");
      let paymentResponse: Response;
      try {
        paymentResponse = await fetchWithRetry("/api/create-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan: plan.key,
            period: plan.period,
            userId,
            customerEmail: email,
            customerName: formData.name.trim(),
            cpfCnpj: cpfCnpjDigits,
          }),
          timeoutMs: 30000,
        }, 3);
      } catch (netErr) {
        console.error("Erro de rede no create-payment:", netErr);
        toast.error("Conexão instável. Verifica sua internet e tenta de novo.");
        submitLockRef.current = false;
        setIsLoading(false);
        return;
      }

      let paymentData: any;
      try {
        paymentData = await paymentResponse.json();
      } catch (parseErr) {
        console.error("Resposta inválida do create-payment:", parseErr);
        toast.error("Resposta inesperada do servidor. Tenta de novo em alguns segundos.");
        submitLockRef.current = false;
        setIsLoading(false);
        return;
      }

      if (!paymentResponse.ok || !paymentData.success) {
        const msg = paymentData?.error || paymentData?.message || "Erro ao gerar pagamento";
        console.error("Falha create-payment:", { status: paymentResponse.status, data: paymentData });
        toast.error(humanizeError(msg));
        submitLockRef.current = false;
        setIsLoading(false);
        return;
      }

      // 5. Limpar rascunho local e redirecionar pro Asaas
      setLoadingStep("Redirecionando para o pagamento...");
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }

      if (paymentData.paymentUrl) {
        window.location.href = paymentData.paymentUrl;
      } else {
        toast.error("Pagamento gerado mas sem link. Entra em contato no WhatsApp.");
        submitLockRef.current = false;
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Erro no checkout:", error);
      toast.error(humanizeError((error as Error)?.message));
      submitLockRef.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Loading overlay — fullscreen com steps */}
      {isLoading && (
        <div className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="max-w-sm w-full text-center">
            <div className="relative inline-flex mb-5">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-100" />
              <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-1.5">
              {loadingStep || "Processando..."}
            </h3>
            <p className="text-sm text-neutral-500 mb-6">
              Um minutinho, tá quase lá.
            </p>
            <div className="space-y-2 text-left bg-neutral-50 rounded-xl p-4">
              <LoadingStep label="Criando sua conta" done={!!loadingStep && loadingStep !== "Criando sua conta..."} active={loadingStep === "Criando sua conta..."} />
              <LoadingStep label="Preparando pagamento" done={loadingStep === "Gerando link de pagamento..." || loadingStep === "Redirecionando para o pagamento..."} active={loadingStep === "Preparando pagamento..."} />
              <LoadingStep label="Gerando link" done={loadingStep === "Redirecionando para o pagamento..."} active={loadingStep === "Gerando link de pagamento..."} />
              <LoadingStep label="Indo pro pagamento" done={false} active={loadingStep === "Redirecionando para o pagamento..."} />
            </div>
            <p className="text-[11px] text-neutral-400 mt-4">
              Não feche essa página.
            </p>
          </div>
        </div>
      )}

      {/* Header com trust bar */}
      <header className="bg-white border-b border-neutral-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <div className="hidden md:flex items-center gap-5 text-xs text-neutral-600">
            <div className="flex items-center gap-1.5">
              <Lock size={14} className="text-emerald-500" />
              <span>Conexão segura SSL</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Garantia de 7 dias</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users size={14} className="text-emerald-500" />
              <span>+500 paisagistas já usam</span>
            </div>
          </div>
          <div className="md:hidden flex items-center gap-1.5 text-xs text-neutral-600">
            <Lock size={14} className="text-emerald-500" />
            <span>Checkout seguro</span>
          </div>
        </div>
        {/* Barra de progresso */}
        <div className="bg-emerald-50 border-t border-emerald-100">
          <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-2 text-xs font-medium text-emerald-800">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">1</div>
              <span>Seus dados</span>
            </div>
            <div className="w-6 h-px bg-emerald-300" />
            <div className="flex items-center gap-1.5 text-emerald-500/70">
              <div className="w-5 h-5 rounded-full bg-white border border-emerald-300 flex items-center justify-center text-[10px] font-bold">2</div>
              <span>Pagamento</span>
            </div>
            <div className="w-6 h-px bg-emerald-200" />
            <div className="flex items-center gap-1.5 text-emerald-500/50">
              <div className="w-5 h-5 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-[10px] font-bold">3</div>
              <span>Acesso</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr,400px] gap-8 items-start">
          {/* Formulário */}
          <div className="order-2 md:order-1">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8">
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-3">
                <Sparkles size={11} />
                Passo 1 de 3 · Leva 1 minuto
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold text-neutral-900 mb-2 tracking-tight">
                Cria sua conta e <span className="text-emerald-600">começa hoje</span>
              </h1>
              <p className="text-neutral-500 mb-6 text-sm">
                Acesso liberado na hora depois do pagamento. Primeira proposta em 3 minutos.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Nome */}
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-neutral-700 mb-1.5 block">
                    Nome completo
                  </Label>
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="João da Silva"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`pl-9 ${isNameValid ? "pr-9 border-emerald-300" : ""}`}
                      autoComplete="name"
                      disabled={isLoading}
                    />
                    {isNameValid && (
                      <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" strokeWidth={3} />
                    )}
                  </div>
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                {/* Email */}
                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-neutral-700 mb-1.5 block">
                    E-mail
                  </Label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="voce@exemplo.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`pl-9 ${isEmailValid ? "pr-9 border-emerald-300" : ""}`}
                      autoComplete="email"
                      disabled={isLoading}
                    />
                    {isEmailValid && (
                      <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" strokeWidth={3} />
                    )}
                  </div>
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>

                {/* Telefone + CPF/CNPJ lado a lado */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-neutral-700 mb-1.5 block">
                      Telefone / WhatsApp
                    </Label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <Input
                        id="phone"
                        type="tel"
                        inputMode="numeric"
                        placeholder="(11) 99999-9999"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: formatPhone(e.target.value) })}
                        className={`pl-9 ${isPhoneValid ? "pr-9 border-emerald-300" : ""}`}
                        autoComplete="tel"
                        disabled={isLoading}
                      />
                      {isPhoneValid && (
                        <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" strokeWidth={3} />
                      )}
                    </div>
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <Label htmlFor="cpfCnpj" className="text-sm font-medium text-neutral-700 mb-1.5 flex items-center justify-between">
                      <span>CPF ou CNPJ</span>
                      {cpfCnpjType !== "none" && (
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          isCpfCnpjValid
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}>
                          {cpfCnpjType === "cpf" ? "CPF" : "CNPJ"}
                        </span>
                      )}
                    </Label>
                    <div className="relative">
                      <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <Input
                        id="cpfCnpj"
                        type="text"
                        inputMode="numeric"
                        placeholder={cpfCnpjType === "cnpj" ? "00.000.000/0000-00" : "000.000.000-00"}
                        value={formData.cpfCnpj}
                        onChange={(e) => setFormData({ ...formData, cpfCnpj: formatCpfCnpj(e.target.value) })}
                        className={`pl-9 ${isCpfCnpjValid ? "pr-9 border-emerald-300" : ""}`}
                        disabled={isLoading}
                      />
                      {isCpfCnpjValid && (
                        <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 animate-in fade-in zoom-in duration-200" strokeWidth={3} />
                      )}
                    </div>
                    {errors.cpfCnpj && <p className="text-xs text-red-500 mt-1">{errors.cpfCnpj}</p>}
                  </div>
                </div>

                {/* Senha */}
                <div>
                  <Label htmlFor="password" className="text-sm font-medium text-neutral-700 mb-1.5 block">
                    Senha (mínimo 8 caracteres)
                  </Label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Sua senha"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="pl-9 pr-10"
                      autoComplete="new-password"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {formData.password.length > 0 && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <div className="flex-1 flex gap-1">
                        {[1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              i <= passwordStrength
                                ? passwordStrength === 1
                                  ? "bg-red-400"
                                  : passwordStrength === 2
                                  ? "bg-amber-400"
                                  : "bg-emerald-500"
                                : "bg-neutral-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`text-[10px] font-semibold uppercase tracking-wider ${
                        passwordStrength === 1 ? "text-red-500" :
                        passwordStrength === 2 ? "text-amber-600" :
                        passwordStrength === 3 ? "text-emerald-600" : "text-neutral-400"
                      }`}>
                        {passwordStrength === 1 ? "Fraca" : passwordStrength === 2 ? "Boa" : passwordStrength === 3 ? "Forte" : ""}
                      </span>
                    </div>
                  )}
                  {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                </div>

                {/* Termos */}
                <div className="flex items-start gap-2 pt-2">
                  <Checkbox
                    id="acceptTerms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, acceptTerms: checked === true })
                    }
                    disabled={isLoading}
                  />
                  <label htmlFor="acceptTerms" className="text-xs text-neutral-600 leading-relaxed cursor-pointer">
                    Concordo com os{" "}
                    <Link to="/termos" target="_blank" className="text-emerald-600 hover:underline">
                      Termos de Uso
                    </Link>{" "}
                    e{" "}
                    <Link to="/privacidade" target="_blank" className="text-emerald-600 hover:underline">
                      Política de Privacidade
                    </Link>
                    . Sei que tenho garantia de 7 dias com reembolso total.
                  </label>
                </div>
                {errors.acceptTerms && <p className="text-xs text-red-500 -mt-2">{errors.acceptTerms}</p>}

                {/* Botão */}
                <Button
                  type="submit"
                  disabled={!isFormValid || isLoading}
                  className="w-full h-14 text-base font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all mt-4 disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 animate-spin" size={18} />
                      {loadingStep || "Processando..."}
                    </>
                  ) : (
                    <>
                      Pagar {plan.price}{plan.priceNote} e começar
                      <ArrowRight className="ml-2" size={18} />
                    </>
                  )}
                </Button>

                {/* Acesso imediato + formas de pagamento — tudo em 1 bloco */}
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-3.5 mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap size={14} className="text-emerald-500 flex-shrink-0" strokeWidth={2.5} />
                    <p className="text-xs font-semibold text-neutral-800">Acesso liberado na hora do pagamento</p>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    <div className="flex items-center gap-1 bg-white border border-neutral-200 rounded-md px-2 py-1">
                      <svg viewBox="0 0 24 24" className="w-3 h-3" aria-label="Pix"><path fill="#4BB8A9" d="M5.3 18.7L1.9 15.4a4 4 0 0 1 0-5.7l3.4-3.3a4 4 0 0 1 2.8-1.2h2.5L6.4 10.3a2 2 0 0 0 0 2.9l4.1 4.1H7.9a4 4 0 0 1-2.6-1zm11.3-10.5a4 4 0 0 1 2.6 1.1l3.4 3.3a4 4 0 0 1 0 5.7l-3.4 3.3a4 4 0 0 1-2.8 1.1H14l4.2-4a2 2 0 0 0 0-3L14 11h2.6zM12 3l3.3 3.3a2 2 0 0 1-2.9 0L12 5.8l-.3.5a2 2 0 0 1-2.9 0L12 3zm0 18l3.3-3.3a2 2 0 0 0-2.9 0L12 18.2l-.3-.5a2 2 0 0 0-2.9 0L12 21z"/></svg>
                      <span className="text-[10px] font-bold text-neutral-700">Pix</span>
                    </div>
                    <div className="flex items-center bg-white border border-neutral-200 rounded-md px-2 py-1">
                      <span className="text-[10px] font-black italic text-[#1A1F71] tracking-tight">VISA</span>
                    </div>
                    <div className="flex items-center bg-white border border-neutral-200 rounded-md px-1.5 py-1">
                      <svg viewBox="0 0 32 20" className="h-3" aria-label="Mastercard">
                        <circle cx="12" cy="10" r="7" fill="#EB001B"/>
                        <circle cx="20" cy="10" r="7" fill="#F79E1B"/>
                        <path d="M16 4.5a7 7 0 0 0 0 11 7 7 0 0 0 0-11z" fill="#FF5F00"/>
                      </svg>
                    </div>
                    <div className="flex items-center bg-white border border-neutral-200 rounded-md px-2 py-1">
                      <span className="text-[10px] font-bold text-neutral-900">elo</span>
                    </div>
                    <div className="flex items-center gap-1 bg-white border border-neutral-200 rounded-md px-2 py-1">
                      <FileText size={11} className="text-neutral-700" />
                      <span className="text-[10px] font-semibold text-neutral-700">Boleto</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-neutral-500 mt-3 pt-3 border-t border-neutral-200">
                    <Lock size={10} className="text-emerald-500" />
                    <span>Processado pela <strong className="text-neutral-700">Asaas</strong> · SSL 256 bits · Regulado pelo BCB</span>
                  </div>
                </div>

                {/* Link pra login */}
                <p className="text-center text-xs text-neutral-500 pt-2 border-t border-neutral-100 mt-2 pt-3">
                  Já tem conta?{" "}
                  <Link to="/login" className="text-emerald-600 hover:underline font-semibold">
                    Entrar
                  </Link>
                </p>
              </form>
            </div>
          </div>

          {/* Resumo do pedido */}
          <div className="order-1 md:order-2">
            <div className="md:sticky md:top-4 space-y-3">
              <div className={`rounded-2xl p-6 md:p-7 border-2 ${
                plan.key === "pro"
                  ? "border-emerald-500 bg-gradient-to-b from-emerald-50/60 to-white shadow-lg shadow-emerald-500/10"
                  : "border-neutral-200 bg-white"
              }`}>
                {plan.badge && (
                  <div className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 w-fit shadow-sm">
                    <Crown size={12} />
                    {plan.badge}
                  </div>
                )}

                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                  Seu plano
                </p>
                <h2 className="text-2xl font-bold text-neutral-900 mb-4">Jardinei {plan.name}</h2>

                {/* Breakdown de preço */}
                <div className="bg-white/70 rounded-xl border border-neutral-200 p-4 mb-5">
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-4xl font-bold text-neutral-900 tabular-nums">{plan.price}</span>
                    <span className="text-base text-neutral-500">{plan.priceNote}</span>
                  </div>
                  {plan.key === "pro" && (
                    <div className="flex items-center justify-between border-t border-neutral-100 pt-2.5 mt-2.5">
                      <span className="text-xs text-neutral-500">Total cobrado hoje</span>
                      <span className="text-sm font-bold text-neutral-900 tabular-nums">R$ 804,00</span>
                    </div>
                  )}
                  <p className="text-xs text-emerald-700 font-semibold mt-2 flex items-center gap-1">
                    {plan.key === "pro" && <Sparkles size={11} />}
                    {plan.totalNote}
                  </p>
                </div>

                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2.5">
                  O que tá incluído
                </p>
                <ul className="space-y-2 mb-5">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                      <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check size={10} className="text-white" strokeWidth={3} />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* Selo garantia */}
                <div className="bg-white rounded-xl border-2 border-emerald-200 p-4 flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                    <ShieldCheck className="text-white" size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900 mb-0.5">
                      Garantia de 7 dias
                    </p>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Não gostou? Devolvemos 100% no Pix em 24h. Zero pergunta.
                    </p>
                  </div>
                </div>

                {/* Trocar plano */}
                <div className="mt-4 text-center">
                  <Link
                    to={`/checkout?plan=${plan.key === "pro" ? "essential" : "pro"}`}
                    className="text-xs text-neutral-500 hover:text-emerald-600 underline"
                  >
                    Mudar para plano {plan.key === "pro" ? "Mensal" : "Anual"}
                  </Link>
                </div>
              </div>

              {/* Social proof card (desktop only) */}
              <div className="hidden md:block bg-white rounded-2xl border border-neutral-200 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex -space-x-1.5">
                    <img src="https://marketplace.canva.com/EADje7AKby0/2/0/800w/canva-folhas-verde-e-creme-paisagismo-logotipo-3BoEgrONMdg.jpg" alt="Paisagismo" loading="lazy" className="w-6 h-6 rounded-full border border-white object-cover bg-neutral-200" />
                    <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy_F_9thkfmWCaNLQnVA9_oX-ttrWkgTH_Cw&s" alt="Jardinagem" loading="lazy" className="w-6 h-6 rounded-full border border-white object-cover bg-neutral-200" />
                    <img src="https://s3-sa-east-1.amazonaws.com/projetos-artes/fullsize%2F2012%2F07%2F10%2F11%2FWDL-Logo-16519_36625_050940821_2027567765.jpg" alt="Paisagismo Profissional" loading="lazy" className="w-6 h-6 rounded-full border border-white object-cover bg-neutral-200" />
                    <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS76qt1T8WxZe0ClGPjdGijUx1_A6ioIfYZg&s" alt="Floricultura" loading="lazy" className="w-6 h-6 rounded-full border border-white object-cover bg-neutral-200" />
                    <img src="https://psddesign.com.br/wp-content/uploads/2024/01/12856-logo-flowers-floricultura.webp" alt="Logo Flowers Floricultura" loading="lazy" className="w-6 h-6 rounded-full border border-white object-cover bg-neutral-200" />
                  </div>
                  <p className="text-xs font-semibold text-neutral-700">+500 paisagistas já assinaram</p>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  "Fechei 11 projetos mês passado usando o Jardinei. Melhor investimento que fiz."
                </p>
                <p className="text-[10px] text-neutral-400 mt-1.5">— João M., Floricultura BH</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function LoadingStep({ label, done, active }: { label: string; done: boolean; active: boolean }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
        done ? "bg-emerald-500" : active ? "bg-emerald-100" : "bg-neutral-200"
      }`}>
        {done ? (
          <Check size={12} className="text-white" strokeWidth={3} />
        ) : active ? (
          <Loader2 size={12} className="text-emerald-600 animate-spin" />
        ) : (
          <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
        )}
      </div>
      <span className={`${done ? "text-neutral-900 font-medium" : active ? "text-emerald-700 font-medium" : "text-neutral-400"}`}>
        {label}
      </span>
    </div>
  );
}
