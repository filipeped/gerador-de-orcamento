import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, User, Phone, Loader2 } from "lucide-react";
import { trackPageView } from "@/services/metaPixel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { DeduplicationEngine } from "@/tracking/core/DeduplicationEngine";
import { BrowserPixelProvider } from "@/tracking/providers/BrowserPixelProvider";
import { RealCAPIProvider } from "@/tracking/providers/RealCAPIProvider";
import { CookieManager } from "@/tracking/utils/CookieManager";
import { IPDetector } from "@/tracking/utils/IPDetector";
import { GeoEnrichment } from "@/tracking/utils/GeoEnrichment";

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

// Função para hash SHA256 (para enviar dados hasheados ao Meta)
async function hashSHA256(value: string): Promise<string> {
  if (!value || typeof value !== 'string') return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(value.toLowerCase().trim());
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return '';
  }
}

// Função para tracking de Lead com dados do usuário
async function trackLeadWithUserData(userData: { name: string; email: string; phone: string }) {
  try {
    console.log('🎯 LEAD CADASTRO: Iniciando tracking com dados do usuário...');

    // Gerar IDs únicos
    const eventId = await DeduplicationEngine.generateEventId('lead');
    const externalId = await DeduplicationEngine.getValidExternalId();

    // Obter cookies e dados
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // Hashear dados do usuário (Meta exige SHA256)
    const hashedEmail = await hashSHA256(userData.email);
    const hashedPhone = await hashSHA256(userData.phone.replace(/\D/g, '')); // Só números
    const hashedName = await hashSHA256(userData.name);

    // Extrair primeiro e último nome
    const nameParts = userData.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const hashedFirstName = await hashSHA256(firstName);
    const hashedLastName = await hashSHA256(lastName);

    console.log('📊 Dados hasheados para CAPI:', {
      email: hashedEmail.substring(0, 16) + '...',
      phone: hashedPhone.substring(0, 16) + '...',
      firstName: hashedFirstName.substring(0, 16) + '...',
      lastName: hashedLastName.substring(0, 16) + '...'
    });

    // Preparar user_data com dados do usuário
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;
    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      // Dados do usuário hasheados
      ...(hashedEmail && { em: hashedEmail }),
      ...(hashedPhone && { ph: hashedPhone }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
      // Geo-enrichment
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    // Custom data
    const customData = {
      content_name: 'cadastro_jardinei',
      content_category: 'signup',
      value: 10,
      currency: 'BRL'
    };

    // 1. Disparar via Pixel (browser) COM RETRY
    let pixelSuccess = false;
    const maxAttempts = 3;
    let pixelAttempts = 0;

    while (!pixelSuccess && pixelAttempts < maxAttempts) {
      try {
        pixelSuccess = BrowserPixelProvider.trackEvent('Lead', customData, { eventID: eventId });
        if (!pixelSuccess) throw new Error('Pixel não retornou sucesso');
        console.log('✅ Lead Pixel:', pixelSuccess);
      } catch (err) {
        pixelAttempts++;
        console.error(`❌ Erro Pixel Lead (tentativa ${pixelAttempts}/${maxAttempts}):`, err);
        if (pixelAttempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 300 * pixelAttempts)); // Backoff exponencial
        }
      }
    }

    // 2. Disparar via CAPI (servidor) COM RETRY
    let capiSuccess = false;
    let capiAttempts = 0;

    while (!capiSuccess && capiAttempts < maxAttempts) {
      try {
        const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, capiUserData, customData);
        capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
        if (!capiSuccess) throw new Error('CAPI não retornou sucesso');
        console.log('✅ Lead CAPI:', capiSuccess);
      } catch (err) {
        capiAttempts++;
        console.error(`❌ Erro CAPI Lead (tentativa ${capiAttempts}/${maxAttempts}):`, err);
        if (capiAttempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 300 * capiAttempts)); // Backoff exponencial
        }
      }
    }

    console.log('🎯 LEAD CADASTRO: Resultado final:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;

  } catch (error) {
    console.error('❌ LEAD CADASTRO: Erro crítico:', error);
    return false;
  }
}

// Tracking CompleteRegistration - cadastro completo
async function trackCompleteRegistration(userData: { email: string; name: string }) {
  try {
    console.log('✅ COMPLETE REGISTRATION: Iniciando tracking...');

    const eventId = await DeduplicationEngine.generateEventId('complete_reg');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    const hashedEmail = await hashSHA256(userData.email);
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;

    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedEmail && { em: hashedEmail }),
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    const customData = {
      content_name: 'cadastro_completo_jardinei',
      status: 'registered',
      value: 15,
      currency: 'BRL'
    };

    // Disparar Pixel
    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('CompleteRegistration', customData, { eventID: eventId });
    } catch (err) {
      console.error('❌ Erro Pixel CompleteRegistration:', err);
    }

    // Disparar CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('CompleteRegistration', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error('❌ Erro CAPI CompleteRegistration:', err);
    }

    console.log('✅ COMPLETE REGISTRATION: Resultado:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('❌ COMPLETE REGISTRATION: Erro crítico:', error);
    return false;
  }
}

// Tracking StartTrial - início do período de teste
async function trackStartTrial(userData: { email: string; name: string }) {
  try {
    console.log('🚀 START TRIAL: Iniciando tracking...');

    const eventId = await DeduplicationEngine.generateEventId('start_trial');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    const hashedEmail = await hashSHA256(userData.email);
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;

    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedEmail && { em: hashedEmail }),
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    const customData = {
      content_name: 'trial_jardinei_7_dias',
      predicted_ltv: 500,
      value: 0,
      currency: 'BRL'
    };

    // Disparar Pixel
    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('StartTrial', customData, { eventID: eventId });
    } catch (err) {
      console.error('❌ Erro Pixel StartTrial:', err);
    }

    // Disparar CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('StartTrial', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error('❌ Erro CAPI StartTrial:', err);
    }

    console.log('🚀 START TRIAL: Resultado:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('❌ START TRIAL: Erro crítico:', error);
    return false;
  }
}

export default function Cadastro() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const hasTracked = useRef(false);

  // 🎯 Tracking: PageView
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView().then((success) => {
        console.log('📄 Cadastro: PageView tracked:', success);
      });
    }
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Nome deve ter pelo menos 3 caracteres";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!phoneDigits) {
      newErrors.phone = "WhatsApp é obrigatório";
    } else if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      newErrors.phone = "WhatsApp inválido";
    }

    if (!formData.email) {
      newErrors.email = "E-mail é obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "E-mail inválido";
    }

    if (!formData.password) {
      newErrors.password = "Senha é obrigatória";
    } else if (formData.password.length < 8) {
      newErrors.password = "Senha deve ter pelo menos 8 caracteres";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirme sua senha";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "As senhas não coincidem";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Você deve aceitar os termos";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    const result = await register(formData.name, formData.email, formData.password);

    if (result.success) {
      // 🎯 TRACKING: Disparar eventos de conversão
      const trackingData = { name: formData.name, email: formData.email, phone: formData.phone };

      // 1. Lead (interesse)
      trackLeadWithUserData(trackingData).then((success) => {
        console.log('🎯 Lead tracking no cadastro:', success ? 'sucesso' : 'falhou');
      });

      // 2. CompleteRegistration (cadastro completo)
      trackCompleteRegistration({ email: formData.email, name: formData.name }).then((success) => {
        console.log('✅ CompleteRegistration tracking:', success ? 'sucesso' : 'falhou');
      });

      // 3. StartTrial (início do trial de 7 dias)
      trackStartTrial({ email: formData.email, name: formData.name }).then((success) => {
        console.log('🚀 StartTrial tracking:', success ? 'sucesso' : 'falhou');
      });

      if (result.needsConfirmation) {
        setShowEmailModal(true);
      } else {
        toast.success("Conta criada com sucesso! Bem-vindo!");
        navigate("/propostas");
      }
    } else {
      toast.error(result.error || "Erro ao criar conta. Tente novamente.");
    }

    setIsLoading(false);
  };

  const updateField = (field: keyof typeof formData, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as keyof FormErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const handleGoogleSignup = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Google signup error:", error);
      toast.error("Erro ao cadastrar com Google. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen bg-muted flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-verde-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-verde-200 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/">
            <Logo size="lg" />
          </Link>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl shadow-xl border border-border p-8 animate-card-in">
          <h2 className="text-2xl font-display font-bold text-center mb-2">
            Crie sua conta grátis
          </h2>
          <p className="text-center text-muted-foreground mb-8">
            Comece a criar propostas profissionais hoje
          </p>

          {/* Google Signup */}
          <button
            onClick={handleGoogleSignup}
            className="w-full py-3 border border-neutral-200 hover:bg-neutral-50 active:bg-neutral-100 active:scale-[0.98] rounded-full text-sm font-medium transition-all flex items-center justify-center gap-2 mb-6 touch-feedback"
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

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-card text-muted-foreground">ou cadastre com e-mail</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  id="name"
                  type="text"
                  placeholder="João Silva"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={`pl-10 ${errors.name ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">WhatsApp</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={formData.phone}
                  onChange={(e) => {
                    const formatted = formatPhone(e.target.value);
                    updateField("phone", formatted);
                  }}
                  className={`pl-10 ${errors.phone ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {errors.phone && (
                <p className="text-sm text-destructive">{errors.phone}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={`pl-10 ${errors.email ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres"
                  value={formData.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  className={`pl-10 pr-10 ${errors.password ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Repita a senha"
                  value={formData.confirmPassword}
                  onChange={(e) => updateField("confirmPassword", e.target.value)}
                  className={`pl-10 pr-10 ${errors.confirmPassword ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Terms */}
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="terms"
                  checked={formData.acceptTerms}
                  onCheckedChange={(checked) => updateField("acceptTerms", checked as boolean)}
                  className={`mt-0.5 ${errors.acceptTerms ? "border-destructive" : ""}`}
                  disabled={isLoading}
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  Li e aceito os{" "}
                  <Link to="/termos" className="text-primary hover:underline">
                    Termos de Uso
                  </Link>{" "}
                  e{" "}
                  <Link to="/privacidade" className="text-primary hover:underline">
                    Política de Privacidade
                  </Link>
                </label>
              </div>
              {errors.acceptTerms && (
                <p className="text-sm text-destructive">{errors.acceptTerms}</p>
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
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando conta...
                </>
              ) : (
                "Criar minha conta"
              )}
            </button>
          </form>

          {/* Login link */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            Já tem conta?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>

      {/* Email Confirmation Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xs w-full p-6 text-center animate-in zoom-in-95 fade-in duration-300 shadow-xl">
            {/* Icon */}
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="w-6 h-6 text-primary" />
            </div>

            {/* Title */}
            <h2 className="text-lg font-semibold text-neutral-900 mb-1">
              Verifique seu email
            </h2>

            {/* Email */}
            <p className="text-sm text-muted-foreground mb-4">
              Enviamos um link para <strong className="text-foreground">{formData.email}</strong>
            </p>

            {/* Spam hint */}
            <p className="text-xs text-muted-foreground mb-5">
              Não encontrou? Olhe no spam
            </p>

            {/* Button */}
            <Button
              onClick={() => navigate("/login")}
              className="w-full"
            >
              Ir para login
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
