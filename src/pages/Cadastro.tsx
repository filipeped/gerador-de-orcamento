import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Phone, Loader2, ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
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
  code?: string;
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
async function trackLeadWithUserData(userData: { name: string; phone: string; email?: string }) {
  try {
    console.log('🎯 LEAD CADASTRO: Iniciando tracking com dados do usuário...');

    const eventId = await DeduplicationEngine.generateEventId('lead');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // Hashear dados do usuário (Meta exige SHA256)
    const hashedPhone = await hashSHA256(userData.phone.replace(/\D/g, ''));
    const hashedEmail = userData.email ? await hashSHA256(userData.email) : '';

    // Extrair primeiro e último nome
    const nameParts = userData.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const hashedFirstName = await hashSHA256(firstName);
    const hashedLastName = await hashSHA256(lastName);

    console.log('📊 Dados hasheados para CAPI:', {
      phone: hashedPhone.substring(0, 16) + '...',
      firstName: hashedFirstName.substring(0, 16) + '...',
      lastName: hashedLastName.substring(0, 16) + '...'
    });

    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;
    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedPhone && { ph: hashedPhone }),
      ...(hashedEmail && { em: hashedEmail }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    const customData = {
      content_name: 'cadastro_jardinei',
      content_category: 'signup',
      value: 10,
      currency: 'BRL'
    };

    // Disparar via Pixel
    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('Lead', customData, { eventID: eventId });
      console.log('✅ Lead Pixel:', pixelSuccess);
    } catch (err) {
      console.error('❌ Erro Pixel Lead:', err);
    }

    // Disparar via CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
      console.log('✅ Lead CAPI:', capiSuccess);
    } catch (err) {
      console.error('❌ Erro CAPI Lead:', err);
    }

    console.log('🎯 LEAD CADASTRO: Resultado final:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;

  } catch (error) {
    console.error('❌ LEAD CADASTRO: Erro crítico:', error);
    return false;
  }
}

// Tracking CompleteRegistration
async function trackCompleteRegistration(userData: { name: string; phone: string; email?: string }) {
  try {
    console.log('✅ COMPLETE REGISTRATION: Iniciando tracking...');

    const eventId = await DeduplicationEngine.generateEventId('complete_reg');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    const hashedPhone = await hashSHA256(userData.phone.replace(/\D/g, ''));
    const hashedEmail = userData.email ? await hashSHA256(userData.email) : '';
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;

    const nameParts = userData.name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
    const hashedFirstName = await hashSHA256(firstName);
    const hashedLastName = await hashSHA256(lastName);

    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedPhone && { ph: hashedPhone }),
      ...(hashedEmail && { em: hashedEmail }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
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

    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('CompleteRegistration', customData, { eventID: eventId });
    } catch (err) {
      console.error('❌ Erro Pixel CompleteRegistration:', err);
    }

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

type Step = 'phone' | 'code' | 'details';

export default function Cadastro() {
  const navigate = useNavigate();
  const { register, login } = useAuth();
  const [step, setStep] = useState<Step>('phone');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [countdown, setCountdown] = useState(0);
  const [verificationToken, setVerificationToken] = useState('');

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    code: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const hasTracked = useRef(false);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Tracking: PageView
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
    }
  }, []);

  // Countdown para reenviar código
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Focus no input de código quando mudar para step code
  useEffect(() => {
    if (step === 'code' && codeInputRef.current) {
      codeInputRef.current.focus();
    }
  }, [step]);

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/^(\d{2})(\d)/g, "($1) $2")
        .replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const updateField = (field: keyof typeof formData, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as keyof FormErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  // ============================================
  // STEP 1: Enviar código para WhatsApp
  // ============================================
  const handleSendCode = async () => {
    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (!phoneDigits) {
      setErrors({ phone: "WhatsApp é obrigatório" });
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setErrors({ phone: "WhatsApp inválido" });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // Verificar se telefone já existe
      const checkResponse = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check', phone: phoneDigits }),
      });
      const checkData = await checkResponse.json();

      if (checkData.exists) {
        setErrors({ phone: checkData.message || "Este WhatsApp já está cadastrado" });
        setIsLoading(false);
        return;
      }

      // Enviar código
      const sendResponse = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone: phoneDigits }),
      });
      const sendData = await sendResponse.json();

      if (!sendResponse.ok || !sendData.success) {
        if (sendResponse.status === 429) {
          toast.error("Muitas tentativas. Aguarde 1 hora.");
        } else {
          toast.error(sendData.error || "Erro ao enviar código");
        }
        setIsLoading(false);
        return;
      }

      toast.success("Código enviado para seu WhatsApp!");
      setStep('code');
      setCountdown(60); // 60 segundos para reenviar
    } catch (error) {
      console.error('Erro ao enviar código:', error);
      toast.error("Erro de conexão. Tente novamente.");
    }

    setIsLoading(false);
  };

  // ============================================
  // STEP 2: Verificar código
  // ============================================
  const handleVerifyCode = async (codeOverride?: string) => {
    const codeToVerify = codeOverride || formData.code;
    if (!codeToVerify || codeToVerify.length !== 6) {
      setErrors({ code: "Digite o código de 6 dígitos" });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const phoneDigits = formData.phone.replace(/\D/g, "");
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          phone: phoneDigits,
          code: codeToVerify,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.verified) {
        if (data.maxAttempts) {
          toast.error("Muitas tentativas erradas. Solicite um novo código.");
          setStep('phone');
        } else {
          setErrors({ code: data.error || "Código inválido" });
        }
        setIsLoading(false);
        return;
      }

      setVerificationToken(data.verificationToken);
      toast.success("WhatsApp verificado!");
      setStep('details');
    } catch (error) {
      console.error('Erro ao verificar código:', error);
      toast.error("Erro de conexão. Tente novamente.");
    }

    setIsLoading(false);
  };

  // ============================================
  // STEP 3: Criar conta
  // ============================================
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Nome deve ter pelo menos 3 caracteres";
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

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    // Gerar email baseado no telefone (temporário, pode ser atualizado depois)
    const phoneDigits = formData.phone.replace(/\D/g, "");
    const tempEmail = `${phoneDigits}@jardinei.app`;

    const result = await register(formData.name, tempEmail, formData.password, phoneDigits);

    if (result.success) {
      // Se precisa confirmação de email, auto-confirmar via API (já verificou WhatsApp)
      if (result.needsConfirmation) {
        try {
          const confirmRes = await fetch('/api/verify-phone', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'confirm-user', email: tempEmail, phone: phoneDigits }),
          });
          const confirmData = await confirmRes.json();

          if (confirmData.success) {
            // Login automático após confirmação
            const loginResult = await login(tempEmail, formData.password);
            if (loginResult.success) {
              const trackingData = { name: formData.name, phone: formData.phone };
              trackLeadWithUserData(trackingData);
              trackCompleteRegistration(trackingData);
              toast.success("Conta criada com sucesso! Bem-vindo!");
              navigate("/propostas");
              setIsLoading(false);
              return;
            }
          }
          // Se falhou a confirmação, avisa o usuário
          toast.error("Erro ao confirmar conta. Tente fazer login.");
          navigate("/login");
        } catch {
          toast.error("Erro de conexão. Tente fazer login.");
          navigate("/login");
        }
      } else {
        // Tracking
        const trackingData = { name: formData.name, phone: formData.phone };
        trackLeadWithUserData(trackingData);
        trackCompleteRegistration(trackingData);

        toast.success("Conta criada com sucesso! Bem-vindo!");
        navigate("/propostas");
      }
    } else {
      toast.error(result.error || "Erro ao criar conta. Tente novamente.");
    }

    setIsLoading(false);
  };

  // Reenviar código
  const handleResendCode = async () => {
    if (countdown > 0) return;
    setFormData({ ...formData, code: '' });
    await handleSendCode();
  };

  // Voltar para step anterior
  const handleBack = () => {
    if (step === 'code') {
      setStep('phone');
      setFormData({ ...formData, code: '' });
    } else if (step === 'details') {
      setStep('code');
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

          {/* ============================================ */}
          {/* STEP 1: TELEFONE */}
          {/* ============================================ */}
          {step === 'phone' && (
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-display font-bold mb-2">
                  Crie sua conta grátis
                </h2>
                <p className="text-muted-foreground">
                  Digite seu WhatsApp para começar
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="phone">WhatsApp</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", formatPhone(e.target.value))}
                      className={`pl-10 h-12 text-lg ${errors.phone ? "border-destructive" : ""}`}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-sm text-destructive">{errors.phone}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={isLoading}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Enviar código via WhatsApp
                    </>
                  )}
                </button>

                <p className="text-xs text-center text-muted-foreground">
                  Vamos enviar um código de 6 dígitos para seu WhatsApp
                </p>
              </div>
            </>
          )}

          {/* ============================================ */}
          {/* STEP 2: CÓDIGO */}
          {/* ============================================ */}
          {step === 'code' && (
            <>
              <button
                onClick={handleBack}
                className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
              >
                <ArrowLeft size={16} className="mr-1" />
                Voltar
              </button>

              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-display font-bold mb-2">
                  Digite o código
                </h2>
                <p className="text-muted-foreground">
                  Enviamos para <strong>{formData.phone}</strong>
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="code">Código de verificação</Label>
                  <Input
                    ref={codeInputRef}
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={formData.code}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      updateField("code", value);
                      // Auto-verificar quando digitar 6 dígitos
                      if (value.length === 6) {
                        setTimeout(() => handleVerifyCode(value), 100);
                      }
                    }}
                    className={`text-center text-2xl tracking-[0.5em] h-14 font-mono ${errors.code ? "border-destructive" : ""}`}
                    disabled={isLoading}
                  />
                  {errors.code && (
                    <p className="text-sm text-destructive text-center">{errors.code}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleVerifyCode}
                  disabled={isLoading || formData.code.length !== 6}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar código"
                  )}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Reenviar código em {countdown}s
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-sm text-green-600 hover:underline"
                    >
                      Reenviar código
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ============================================ */}
          {/* STEP 3: DETALHES DA CONTA */}
          {/* ============================================ */}
          {step === 'details' && (
            <>
              <button
                onClick={handleBack}
                className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
              >
                <ArrowLeft size={16} className="mr-1" />
                Voltar
              </button>

              <div className="text-center mb-6">
                <h2 className="text-2xl font-display font-bold mb-2">
                  Quase lá!
                </h2>
                <p className="text-muted-foreground">
                  Complete seus dados para criar a conta
                </p>
              </div>

              <form onSubmit={handleCreateAccount} className="space-y-5">
                {/* WhatsApp verificado */}
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <CheckCircle2 className="text-green-600" size={20} />
                  <span className="text-sm text-green-700">
                    WhatsApp verificado: <strong>{formData.phone}</strong>
                  </span>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Seu nome</Label>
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
                      autoFocus
                    />
                  </div>
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">Crie uma senha</Label>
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
                      className={`pl-10 ${errors.confirmPassword ? "border-destructive" : ""}`}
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
                  className="w-full py-3 bg-green-600 hover:bg-green-700 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center"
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
            </>
          )}

          {/* Login link */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            Já tem conta?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
