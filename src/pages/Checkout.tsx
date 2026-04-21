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

  const isFormValid =
    formData.name.trim().split(/\s+/).length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()) &&
    formData.phone.replace(/\D/g, "").length >= 10 &&
    formData.cpfCnpj.replace(/\D/g, "").length >= 11 &&
    formData.password.length >= 8 &&
    formData.acceptTerms;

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
      {/* Header mínimo */}
      <header className="bg-white border-b border-neutral-200 py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <Lock size={14} className="text-emerald-500" />
            Checkout seguro
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[1fr,400px] gap-8 items-start">
          {/* Formulário */}
          <div className="order-2 md:order-1">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8">
              <h1 className="text-2xl md:text-3xl font-semibold text-neutral-900 mb-2">
                Falta pouco pra começar
              </h1>
              <p className="text-neutral-500 mb-6 text-sm">
                Preencha e vai direto pro pagamento. Leva 1 minuto.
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
                      className="pl-9"
                      autoComplete="name"
                      disabled={isLoading}
                    />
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
                      className="pl-9"
                      autoComplete="email"
                      disabled={isLoading}
                    />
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
                        className="pl-9"
                        autoComplete="tel"
                        disabled={isLoading}
                      />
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
                        className="pl-9"
                        disabled={isLoading}
                      />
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
                  className="w-full h-12 text-base font-semibold bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-lg shadow-emerald-500/25 mt-4"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 animate-spin" size={18} />
                      {loadingStep || "Processando..."}
                    </>
                  ) : (
                    <>
                      Ir para o pagamento
                      <ArrowRight className="ml-2" size={18} />
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-neutral-500 flex items-center justify-center gap-1.5">
                  <Lock size={12} className="text-emerald-500" />
                  Ambiente seguro · Pix, Cartão ou Boleto via Asaas
                </p>

                {/* Link pra login */}
                <p className="text-center text-xs text-neutral-500 pt-2">
                  Já tem conta?{" "}
                  <Link to="/login" className="text-emerald-600 hover:underline font-medium">
                    Entrar
                  </Link>
                </p>
              </form>
            </div>
          </div>

          {/* Resumo do pedido */}
          <div className="order-1 md:order-2">
            <div className="md:sticky md:top-4">
              <div className={`rounded-2xl p-6 md:p-7 border-2 ${
                plan.key === "pro"
                  ? "border-emerald-500 bg-gradient-to-b from-emerald-50/60 to-white"
                  : "border-neutral-200 bg-white"
              }`}>
                {plan.badge && (
                  <div className="flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 w-fit">
                    <Crown size={12} />
                    {plan.badge}
                  </div>
                )}

                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2">
                  Seu plano
                </p>
                <h2 className="text-2xl font-bold text-neutral-900 mb-1">Jardinei {plan.name}</h2>

                <div className="flex items-baseline gap-1 mt-4 mb-1">
                  <span className="text-4xl font-bold text-neutral-900">{plan.price}</span>
                  <span className="text-base text-neutral-500">{plan.priceNote}</span>
                </div>
                <p className="text-sm text-emerald-600 font-medium mb-5">{plan.totalNote}</p>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                      <Check size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* Selo garantia */}
                <div className="bg-white rounded-xl border border-emerald-200 p-4 flex items-start gap-3">
                  <ShieldCheck className="text-emerald-500 flex-shrink-0" size={24} />
                  <div>
                    <p className="text-sm font-semibold text-neutral-900 mb-0.5">
                      Garantia de 7 dias
                    </p>
                    <p className="text-xs text-neutral-600">
                      Não gostou? Devolvemos 100% no Pix. Sem perguntas.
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
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
