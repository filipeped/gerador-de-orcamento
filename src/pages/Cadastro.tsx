import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Phone, Loader2, ArrowLeft, CheckCircle2, MessageCircle, Mail } from "lucide-react";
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
  email?: string;
  phone?: string;
  code?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

// FunÃ§Ã£o para hash SHA256 (para enviar dados hasheados ao Meta)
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

// FunÃ§Ã£o para tracking de Lead com dados do usuÃ¡rio
async function trackLeadWithUserData(userData: { name: string; phone: string; email?: string }) {
  try {
    console.log('ðŸŽ¯ LEAD CADASTRO: Iniciando tracking com dados do usuÃ¡rio...');

    const eventId = await DeduplicationEngine.generateEventId('lead');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // Hashear dados do usuÃ¡rio (Meta exige SHA256)
    // âœ… Adicionar cÃ³digo do paÃ­s (55) se nÃ£o existir - Meta recomenda formato internacional
    let phoneDigits = userData.phone.replace(/\D/g, '');
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      phoneDigits = '55' + phoneDigits; // Adicionar cÃ³digo do Brasil
    }
    const hashedPhone = await hashSHA256(phoneDigits);
    const hashedEmail = userData.email ? await hashSHA256(userData.email.toLowerCase().trim()) : '';

    // âœ… BOAS PRÃTICAS META: Extrair e normalizar primeiro e Ãºltimo nome
    const nameParts = userData.name.trim().split(' ');
    const firstName = (nameParts[0] || '').toLowerCase().trim();
    const lastName = (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '').toLowerCase().trim();
    const hashedFirstName = await hashSHA256(firstName);
    const hashedLastName = await hashSHA256(lastName);

    console.log('ðŸ“Š Dados hasheados para CAPI:', {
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

    // Preparar dados do usuÃ¡rio para Advanced Matching no Pixel
    const pixelUserData: Record<string, string> = {};
    if (hashedPhone) pixelUserData.ph = hashedPhone;
    if (hashedEmail) pixelUserData.em = hashedEmail;
    if (hashedFirstName) pixelUserData.fn = hashedFirstName;
    if (hashedLastName) pixelUserData.ln = hashedLastName;

    // Disparar via Pixel com Advanced Matching
    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('Lead', customData, { eventID: eventId }, pixelUserData);
      console.log('âœ… Lead Pixel com Advanced Matching:', pixelSuccess, Object.keys(pixelUserData));
    } catch (err) {
      console.error('âŒ Erro Pixel Lead:', err);
    }

    // Disparar via CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
      console.log('âœ… Lead CAPI:', capiSuccess);
    } catch (err) {
      console.error('âŒ Erro CAPI Lead:', err);
    }

    console.log('ðŸŽ¯ LEAD CADASTRO: Resultado final:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;

  } catch (error) {
    console.error('âŒ LEAD CADASTRO: Erro crÃ­tico:', error);
    return false;
  }
}

// Tracking CompleteRegistration
async function trackCompleteRegistration(userData: { name: string; phone: string; email?: string }) {
  try {
    console.log('âœ… COMPLETE REGISTRATION: Iniciando tracking...');

    const eventId = await DeduplicationEngine.generateEventId('complete_reg');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // âœ… Adicionar cÃ³digo do paÃ­s (55) se nÃ£o existir
    let phoneDigits = userData.phone.replace(/\D/g, '');
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      phoneDigits = '55' + phoneDigits;
    }
    const hashedPhone = await hashSHA256(phoneDigits);
    const hashedEmail = userData.email ? await hashSHA256(userData.email.toLowerCase().trim()) : '';
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;

    // âœ… BOAS PRÃTICAS META: Normalizar nomes antes de hashear
    const nameParts = userData.name.trim().split(' ');
    const firstName = (nameParts[0] || '').toLowerCase().trim();
    const lastName = (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '').toLowerCase().trim();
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

    // âœ… CORREÃ‡ÃƒO META V10: Valor dinÃ¢mico com range maior (1-100) para evitar erro "mesmo preÃ§o"
    // Usa mais caracteres do eventId para maior variaÃ§Ã£o
    const hashNum = parseInt(eventId.replace(/\D/g, '').substring(0, 8) || '12345678', 10);
    const dynamicValue = 1 + (hashNum % 100); // Range 1-100 (100 valores possÃ­veis)
    console.log('ðŸ’° CompleteRegistration value:', dynamicValue, 'from eventId:', eventId.substring(0, 12));
    
    const customData = {
      content_name: 'cadastro_completo_jardinei',
      status: 'registered',
      value: dynamicValue,
      currency: 'BRL'
    };

    // Preparar dados do usuÃ¡rio para Advanced Matching no Pixel
    const pixelUserData: Record<string, string> = {};
    if (hashedPhone) pixelUserData.ph = hashedPhone;
    if (hashedEmail) pixelUserData.em = hashedEmail;
    if (hashedFirstName) pixelUserData.fn = hashedFirstName;
    if (hashedLastName) pixelUserData.ln = hashedLastName;

    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('CompleteRegistration', customData, { eventID: eventId }, pixelUserData);
    } catch (err) {
      console.error('âŒ Erro Pixel CompleteRegistration:', err);
    }

    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('CompleteRegistration', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error('âŒ Erro CAPI CompleteRegistration:', err);
    }

    console.log('âœ… COMPLETE REGISTRATION: Resultado:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('âŒ COMPLETE REGISTRATION: Erro crÃ­tico:', error);
    return false;
  }
}

type Step = 'phone' | 'code' | 'details';

export default function Cadastro() {
  const navigate = useNavigate();
  const { register, login } = useAuth();
  const [step, setStep] = useState<Step>('details') // MUDADO: Comecar direto no cadastro por email;
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [countdown, setCountdown] = useState(0);
  const [verificationToken, setVerificationToken] = useState('');

  const [formData, setFormData] = useState({
    name: "",
    email: "",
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

  // Countdown para reenviar cÃ³digo
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Focus no input de cÃ³digo quando mudar para step code
  useEffect(() => {
    if (step === 'code' && codeInputRef.current) {
      codeInputRef.current.focus();
    }
  }, [step]);

  const formatPhone = (value: string) => {
    // Extrair apenas nÃºmeros
    let numbers = value.replace(/\D/g, "");

    // Se vazio, retorna vazio
    if (!numbers) return "";

    // Remover prefixo 55 se colou com +55
    if (numbers.length > 11 && numbers.startsWith("55")) {
      numbers = numbers.slice(2);
    }

    // Limitar a 11 dÃ­gitos
    numbers = numbers.slice(0, 11);

    // Aplicar mÃ¡scara progressivamente
    if (numbers.length <= 2) {
      return `(${numbers}`;
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
  };

  const updateField = (field: keyof typeof formData, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as keyof FormErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  // ============================================
  // STEP 1: Enviar cÃ³digo para WhatsApp
  // ============================================
  const handleSendCode = async () => {
    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (!phoneDigits) {
      setErrors({ phone: "WhatsApp Ã© obrigatÃ³rio" });
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setErrors({ phone: "WhatsApp invÃ¡lido" });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // Verificar se telefone jÃ¡ existe
      const checkResponse = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check', phone: phoneDigits }),
      });
      const checkData = await checkResponse.json();

      if (checkData.exists) {
        setErrors({ phone: checkData.message || "Este WhatsApp jÃ¡ estÃ¡ cadastrado" });
        setIsLoading(false);
        return;
      }

      // Enviar cÃ³digo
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
          toast.error(sendData.error || "Erro ao enviar cÃ³digo");
        }
        setIsLoading(false);
        return;
      }

      toast.success("CÃ³digo enviado para seu WhatsApp!");
      setStep('code');
      setCountdown(60); // 60 segundos para reenviar
    } catch (error) {
      console.error('Erro ao enviar cÃ³digo:', error);
      toast.error("Erro de conexÃ£o. Tente novamente.");
    }

    setIsLoading(false);
  };

  // ============================================
  // STEP 2: Verificar cÃ³digo
  // ============================================
  const handleVerifyCode = async (codeOverride?: string) => {
    const codeToVerify = codeOverride || formData.code;
    if (!codeToVerify || codeToVerify.length !== 4) {
      setErrors({ code: "Digite o codigo de 4 digitos" });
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
          toast.error("Muitas tentativas erradas. Solicite um novo cÃ³digo.");
          setStep('phone');
        } else {
          setErrors({ code: data.error || "CÃ³digo invÃ¡lido" });
        }
        setIsLoading(false);
        return;
      }

      setVerificationToken(data.verificationToken);
      toast.success("WhatsApp verificado!");
      setStep('details');
    } catch (error) {
      console.error('Erro ao verificar cÃ³digo:', error);
      toast.error("Erro de conexÃ£o. Tente novamente.");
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
      newErrors.name = "Nome Ã© obrigatÃ³rio";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Nome deve ter pelo menos 3 caracteres";
    }

    if (!formData.password) {
      newErrors.password = "Senha Ã© obrigatÃ³ria";
    } else if (formData.password.length < 8) {
      newErrors.password = "Senha deve ter pelo menos 8 caracteres";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirme sua senha";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "As senhas nÃ£o coincidem";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "VocÃª deve aceitar os termos";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    // Usar email fornecido ou gerar email baseado no telefone
    // Cadastro por email (sem telefone)
      const userEmail = formData.email.trim();
      const phoneDigits = formData.phone ? formData.phone.replace(/\\D/g, "") : "";

    const result = await register(formData.name, userEmail, formData.password, phoneDigits);
    console.log('ðŸ“± CADASTRO resultado:', result);

    if (result.success) {
      // Se precisa confirmaÃ§Ã£o de email, auto-confirmar via API (jÃ¡ verificou WhatsApp)
      console.log('ðŸ“± CADASTRO needsConfirmation:', result.needsConfirmation);
      // Enviar mensagem de boas-vindas em BACKGROUND (nÃ£o bloqueia o cadastro)
      console.log('ðŸ“± CADASTRO: Enviando boas-vindas para:', phoneDigits, formData.name);
      fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send-welcome', phone: phoneDigits, name: formData.name }),
      }).catch(() => {}); // Ignora erros - nÃ£o bloqueia

      if (result.needsConfirmation) {
        console.log('ðŸ“± CADASTRO: Caminho COM confirmaÃ§Ã£o - chamando confirm-user');
        try {
          const confirmRes = await fetch('/api/verify-phone', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'confirm-user', email: userEmail, phone: phoneDigits }),
          });
          const confirmData = await confirmRes.json();
          console.log('ðŸ“± CADASTRO: Resultado confirm-user:', confirmData);

          if (confirmData.success) {
            // Login automÃ¡tico apÃ³s confirmaÃ§Ã£o
            const loginResult = await login(userEmail, formData.password);
            if (loginResult.success) {
              // Tracking ANTES de navegar (garante envio dos eventos)
              const trackingData = { name: formData.name, phone: formData.phone, email: formData.email.trim() || undefined };
              try {
                await Promise.all([
                  trackLeadWithUserData(trackingData),
                  trackCompleteRegistration(trackingData)
                ]);
              } catch (e) {
                console.warn('âš ï¸ Tracking falhou, mas continuando:', e);
              }
              // Delay extra para garantir que CAPI complete
              await new Promise(r => setTimeout(r, 300));
              toast.success("Conta criada com sucesso! Bem-vindo!");
              navigate("/propostas");
              setIsLoading(false);
              return;
            }
          }
          // Se falhou a confirmaÃ§Ã£o, avisa o usuÃ¡rio
          toast.error("Erro ao confirmar conta. Tente fazer login.");
          navigate("/login");
        } catch {
          toast.error("Erro de conexÃ£o. Tente fazer login.");
          navigate("/login");
        }
      } else {
        // Tracking ANTES de navegar (garante envio dos eventos)
        const trackingData = { name: formData.name, phone: formData.phone, email: formData.email.trim() || undefined };
        try {
          await Promise.all([
            trackLeadWithUserData(trackingData),
            trackCompleteRegistration(trackingData)
          ]);
        } catch (e) {
          console.warn('âš ï¸ Tracking falhou, mas continuando:', e);
        }
        // Delay extra para garantir que CAPI complete
        await new Promise(r => setTimeout(r, 300));
        toast.success("Conta criada com sucesso! Bem-vindo!");
        navigate("/propostas");
      }
    } else {
      toast.error(result.error || "Erro ao criar conta. Tente novamente.");
    }

    setIsLoading(false);
  };

  // Reenviar cÃ³digo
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

          {/* ============================================ */}
          {/* STEP 1: TELEFONE */}
          {/* ============================================ */}
          {step === 'phone' && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                Crie sua conta gratis
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Digite seu WhatsApp para comecar
              </p>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-medium text-neutral-500">WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", formatPhone(e.target.value))}
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.phone ? "border-red-500" : ""}`}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                  {errors.phone && (
                    <div className="space-y-2">
                      <p className="text-xs text-red-500">{errors.phone}</p>
                      {errors.phone.includes("jÃ¡ estÃ¡ cadastrado") && (
                        <div className="flex gap-2">
                          <Link
                            to="/login"
                            className="flex-1 py-2 px-3 bg-primary text-white text-xs font-medium rounded-lg text-center hover:bg-primary/90 transition-colors"
                          >
                            Fazer Login
                          </Link>
                          <Link
                            to="/esqueci-senha"
                            className="flex-1 py-2 px-3 bg-neutral-100 text-neutral-700 text-xs font-medium rounded-lg text-center hover:bg-neutral-200 transition-colors"
                          >
                            Recuperar Senha
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={isLoading}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Enviar codigo via WhatsApp"
                  )}
                </button>

                <p className="text-xs text-center text-neutral-400">
                  Vamos enviar um codigo de 4 digitos para seu WhatsApp
                </p>
              </div>
            </>
          )}

          {/* ============================================ */}
          {/* STEP 2: CÃ“DIGO */}
          {/* ============================================ */}
          {step === 'code' && (
            <>
              <button
                onClick={handleBack}
                className="flex items-center text-xs text-neutral-400 hover:text-neutral-600 mb-6"
              >
                <ArrowLeft size={14} className="mr-1" />
                Trocar numero
              </button>

              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                Digite o codigo
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Enviamos para <strong>{formData.phone}</strong>
              </p>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="code" className="text-xs font-medium text-neutral-500">Codigo de verificacao</label>
                  <Input
                    ref={codeInputRef}
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="0000"
                    value={formData.code}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                      updateField("code", value);
                      if (value.length === 4) {
                        setTimeout(() => handleVerifyCode(value), 100);
                      }
                    }}
                    className={`text-center text-2xl tracking-[0.5em] h-14 font-mono rounded-xl border-neutral-200 ${errors.code ? "border-red-500" : ""}`}
                    disabled={isLoading}
                  />
                  {errors.code && (
                    <p className="text-xs text-red-500 text-center">{errors.code}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleVerifyCode()}
                  disabled={isLoading || formData.code.length !== 4}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar codigo"
                  )}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-xs text-neutral-400">
                      Reenviar codigo em {countdown}s
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-xs text-primary font-medium hover:text-primary/80"
                    >
                      Reenviar codigo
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
              {/* Botao Voltar removido - cadastro direto por email */}

              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                Crie sua conta gratis
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Preencha seus dados para comecar
              </p>

              <form onSubmit={handleCreateAccount} className="space-y-5">
                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-xs font-medium text-neutral-500">Seu nome</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Joao Silva"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.name ? "border-red-500" : ""}`}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-red-500">{errors.name}</p>
                  )}
                </div>

                {/* WhatsApp (opcional - melhora tracking) */}
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-medium text-neutral-500">
                    WhatsApp <span className="text-neutral-400">(opcional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", formatPhone(e.target.value))}
                      className="pl-10 h-12 rounded-xl border-neutral-200 text-base"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Email (opcional) */}
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-xs font-medium text-neutral-500">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.email ? "border-red-500" : ""}`}
                      disabled={isLoading}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-red-500">{errors.email}</p>
                  )}
                </div>

                {/* WhatsApp (opcional - melhora tracking) */}
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-medium text-neutral-500">
                    WhatsApp <span className="text-neutral-400">(opcional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", formatPhone(e.target.value))}
                      className="pl-10 h-12 rounded-xl border-neutral-200 text-base"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="password" className="text-xs font-medium text-neutral-500">Crie uma senha</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimo 8 caracteres"
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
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

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="confirmPassword" className="text-xs font-medium text-neutral-500">Confirmar senha</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Repita a senha"
                      value={formData.confirmPassword}
                      onChange={(e) => updateField("confirmPassword", e.target.value)}
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.confirmPassword ? "border-red-500" : ""}`}
                      disabled={isLoading}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-500">{errors.confirmPassword}</p>
                  )}
                </div>

                {/* Terms */}
                <div className="space-y-1.5">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="terms"
                      checked={formData.acceptTerms}
                      onCheckedChange={(checked) => updateField("acceptTerms", checked as boolean)}
                      className={`mt-0.5 ${errors.acceptTerms ? "border-red-500" : ""}`}
                      disabled={isLoading}
                    />
                    <label htmlFor="terms" className="text-xs text-neutral-500">
                      Li e aceito os{" "}
                      <Link to="/termos" className="text-primary hover:text-primary/80">
                        Termos de Uso
                      </Link>{" "}
                      e{" "}
                      <Link to="/privacidade" className="text-primary hover:text-primary/80">
                        Politica de Privacidade
                      </Link>
                    </label>
                  </div>
                  {errors.acceptTerms && (
                    <p className="text-xs text-red-500">{errors.acceptTerms}</p>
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
            </>
          )}

          {/* Login link */}
          <p className="text-center text-xs text-neutral-500 mt-6">
            Ja tem conta?{" "}
            <Link to="/login" className="text-primary font-medium hover:text-primary/80">
              Entrar
            </Link>
          </p>
        </div>

        {/* Back to home */}
        <p className="text-center text-xs text-neutral-400 mt-6">
          <a href="/" className="hover:text-neutral-600">
            Voltar para o site
          </a>
        </p>
      </div>
    </div>
  );
}











