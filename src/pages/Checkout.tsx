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

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cpfCnpj: "",
    password: "",
    acceptTerms: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const hasTracked = useRef(false);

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
  const isNameValid = formData.name.trim().split(/\s+/).length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
  const isPhoneValid = formData.phone.replace(/\D/g, "").length >= 10;
  const isCpfCnpjValid = [11, 14].includes(formData.cpfCnpj.replace(/\D/g, "").length);
  const isPasswordValid = formData.password.length >= 8;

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

    if (formData.name.trim().split(/\s+/).length < 2) {
      newErrors.name = "Informe nome e sobrenome";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "E-mail inválido";
    }
    if (formData.phone.replace(/\D/g, "").length < 10) {
      newErrors.phone = "Telefone inválido";
    }
    const cpfCnpjDigits = formData.cpfCnpj.replace(/\D/g, "");
    if (cpfCnpjDigits.length !== 11 && cpfCnpjDigits.length !== 14) {
      newErrors.cpfCnpj = "CPF (11 dígitos) ou CNPJ (14 dígitos) inválido";
    }
    if (formData.password.length < 8) {
      newErrors.password = "Mínimo 8 caracteres";
    }
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Aceite os termos para continuar";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) return;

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
        // Se precisa de confirmação de email, chama endpoint que auto-confirma
        if (registerResult.needsConfirmation) {
          try {
            await fetch("/api/verify-phone", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "confirm-user", email, phone: phoneDigits }),
            });
          } catch (err) {
            console.warn("Erro ao auto-confirmar, tentando login:", err);
          }
        }
        // Login automático pra pegar user_id
        const loginResult = await login(email, formData.password);
        if (!loginResult.success) {
          toast.error("Conta criada mas erro ao entrar. Tente fazer login manualmente.");
          navigate("/login");
          return;
        }
      } else if (registerResult.error?.toLowerCase().includes("já") || registerResult.error?.toLowerCase().includes("exist")) {
        // Email já cadastrado → tenta login com a senha informada
        const loginResult = await login(email, formData.password);
        if (!loginResult.success) {
          setErrors({
            email: "Este e-mail já tem conta. Entre com sua senha atual ou use outro e-mail.",
          });
          setIsLoading(false);
          return;
        }
      } else {
        toast.error(registerResult.error || "Erro ao criar conta");
        setIsLoading(false);
        return;
      }

      // 2. Pegar o user_id da sessão
      const {
        data: { session },
      } = await supabase.auth.getSession();
      userId = session?.user?.id || null;

      if (!userId) {
        toast.error("Erro ao autenticar. Tente fazer login.");
        navigate("/login");
        return;
      }

      // 3. Salvar CPF/CNPJ e telefone no profile
      setLoadingStep("Preparando pagamento...");
      await supabase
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

      // 4. Criar pagamento no Asaas
      setLoadingStep("Redirecionando para o pagamento...");
      const paymentResponse = await fetch("/api/create-payment", {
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
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentData.success) {
        const msg = paymentData.error || paymentData.message || "Erro ao gerar pagamento";
        toast.error(msg);
        setIsLoading(false);
        return;
      }

      // 5. Redirecionar pro Asaas
      if (paymentData.paymentUrl) {
        window.location.href = paymentData.paymentUrl;
      } else {
        toast.error("Pagamento gerado mas sem link. Entre em contato com o suporte.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Erro no checkout:", error);
      toast.error("Erro inesperado. Tente novamente.");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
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
                    <Label htmlFor="cpfCnpj" className="text-sm font-medium text-neutral-700 mb-1.5 block">
                      CPF ou CNPJ
                    </Label>
                    <div className="relative">
                      <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <Input
                        id="cpfCnpj"
                        type="text"
                        placeholder="000.000.000-00"
                        value={formData.cpfCnpj}
                        onChange={(e) => setFormData({ ...formData, cpfCnpj: formatCpfCnpj(e.target.value) })}
                        className={`pl-9 ${isCpfCnpjValid ? "pr-9 border-emerald-300" : ""}`}
                        disabled={isLoading}
                      />
                      {isCpfCnpjValid && (
                        <Check size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500" strokeWidth={3} />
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

                <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
                  <Zap size={12} className="text-emerald-500" />
                  <span>Acesso liberado <strong className="text-neutral-700">imediatamente</strong> após o pagamento</span>
                </div>

                {/* Trust badges */}
                <div className="border-t border-neutral-100 pt-4 mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 text-center mb-2.5">
                    Formas de pagamento aceitas
                  </p>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
                      <span className="text-[10px] font-bold text-emerald-700">PIX</span>
                    </div>
                    <div className="flex items-center gap-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
                      <CreditCard size={12} className="text-neutral-600" />
                      <span className="text-[10px] font-semibold text-neutral-600">Cartão</span>
                    </div>
                    <div className="flex items-center gap-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
                      <FileText size={12} className="text-neutral-600" />
                      <span className="text-[10px] font-semibold text-neutral-600">Boleto</span>
                    </div>
                    <div className="flex items-center gap-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
                      <Lock size={12} className="text-emerald-500" />
                      <span className="text-[10px] font-semibold text-neutral-600">SSL 256-bit</span>
                    </div>
                  </div>
                  <p className="text-center text-[10px] text-neutral-400 mt-2.5">
                    Processado pela Asaas · Não guardamos dados do seu cartão
                  </p>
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
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex -space-x-1.5">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 border border-white" />
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 border border-white" />
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 border border-white" />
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
