import { useState, useEffect, useRef } from "react";
import { Phone, Loader2, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { getSupabase } from "@/lib/supabase";
import { DeduplicationEngine } from "@/tracking/core/DeduplicationEngine";
import { BrowserPixelProvider } from "@/tracking/providers/BrowserPixelProvider";
import { RealCAPIProvider } from "@/tracking/providers/RealCAPIProvider";
import { CookieManager } from "@/tracking/utils/CookieManager";
import { IPDetector } from "@/tracking/utils/IPDetector";
import { GeoEnrichment } from "@/tracking/utils/GeoEnrichment";

// FunÃ§Ã£o para hash SHA256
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

// âœ… Tracking apÃ³s verificaÃ§Ã£o do telefone (para usuÃ¡rios Google OAuth)
async function trackPhoneVerified(userData: { phone: string; name?: string; userId: string }) {
  try {
    console.log('ðŸ“± PHONE VERIFIED: Iniciando tracking com telefone...');
    
    // Verificar se jÃ¡ disparou nesta sessÃ£o
    const trackKey = `phone_verified_tracked_${userData.userId}`;
    if (sessionStorage.getItem(trackKey)) {
      console.log('ðŸ“± Phone tracking: JÃ¡ disparado nesta sessÃ£o');
      return false;
    }

    const eventId = await DeduplicationEngine.generateEventId('phone_verified');
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // Telefone com cÃ³digo 55
    let phoneDigits = userData.phone.replace(/\D/g, '');
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      phoneDigits = '55' + phoneDigits;
    }
    const hashedPhone = await hashSHA256(phoneDigits);

    // Nome (se disponÃ­vel)
    let hashedFirstName = '';
    let hashedLastName = '';
    if (userData.name) {
      const nameParts = userData.name.trim().split(' ');
      hashedFirstName = await hashSHA256((nameParts[0] || '').toLowerCase().trim());
      hashedLastName = await hashSHA256((nameParts.length > 1 ? nameParts[nameParts.length - 1] : '').toLowerCase().trim());
    }

    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;
    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedPhone && { ph: hashedPhone }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    // âœ… Disparar Lead com telefone (evento adicional para melhorar matching)
    const customData = {
      content_name: 'phone_verification_jardinei',
      content_category: 'phone_verified',
      value: 5,
      currency: 'BRL'
    };

    // Pixel com Advanced Matching
    const pixelUserData: Record<string, string> = {};
    if (hashedPhone) pixelUserData.ph = hashedPhone;
    if (hashedFirstName) pixelUserData.fn = hashedFirstName;
    if (hashedLastName) pixelUserData.ln = hashedLastName;

    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('Lead', customData, { eventID: eventId }, pixelUserData);
    } catch (err) {
      console.error('âŒ Erro Pixel Phone Verified:', err);
    }

    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error('âŒ Erro CAPI Phone Verified:', err);
    }

    // Marcar como disparado
    sessionStorage.setItem(trackKey, 'true');
    
    console.log('ðŸ“± PHONE VERIFIED: Resultado:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('âŒ PHONE VERIFIED: Erro crÃ­tico:', error);
    return false;
  }
}

interface PhoneVerificationProps {
  userId: string;
  userName?: string;
  onComplete: () => void;
}

type Step = "phone" | "code";

export function PhoneVerification({ userId, userName, onComplete }: PhoneVerificationProps) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Countdown para reenviar
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus no input de cÃ³digo
  useEffect(() => {
    if (step === "code" && codeInputRef.current) {
      setTimeout(() => codeInputRef.current?.focus(), 100);
    }
  }, [step]);

  // Formatar telefone
  const formatPhone = (value: string) => {
    let digits = value.replace(/\D/g, "");
    // Remover prefixo 55 se colou com +55
    if (digits.length > 11 && digits.startsWith("55")) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const handleQuickSave = async () => {
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phoneDigits || phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError("WhatsApp invalido");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Verificar se telefone jÃ¡ existe em outra conta
      const checkResponse = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", phone: phoneDigits }),
      });
      const checkData = await checkResponse.json();

      if (checkData.exists) {
        setError("Este WhatsApp ja esta cadastrado em outra conta");
        setIsLoading(false);
        return;
      }

      // Enviar cÃ³digo
      const sendResponse = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", phone: phoneDigits }),
      });
      const sendData = await sendResponse.json();

      if (!sendResponse.ok || !sendData.success) {
        if (sendResponse.status === 429) {
          toast.error("Muitas tentativas. Aguarde 1 hora.");
        } else {
          toast.error(sendData.error || "Erro ao enviar codigo");
        }
        setIsLoading(false);
        return;
      }

      toast.success("Codigo enviado para seu WhatsApp!");
      setStep("code");
      setCountdown(60);
    } catch {
      toast.error("Erro de conexao. Tente novamente.");
    }

    setIsLoading(false);
  };

  const handleVerifyCode = async (codeOverride?: string) => {
    const codeToVerify = codeOverride || code;
    if (!codeToVerify || codeToVerify.length !== 4) {
      setError("Digite o codigo de 4 digitos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const phoneDigits = phone.replace(/\D/g, "");
      const response = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", phone: phoneDigits, code: codeToVerify, name: userName || '' }),
      });
      const data = await response.json();

      if (!response.ok || !data.verified) {
        if (data.maxAttempts) {
          toast.error("Muitas tentativas erradas. Solicite um novo codigo.");
          setStep("phone");
          setCode("");
        } else {
          setError(data.error || "Codigo invalido");
        }
        setIsLoading(false);
        return;
      }

      // Atualizar perfil com telefone verificado
      await getSupabase()
        .from("profiles")
        .update({
          phone: phoneDigits,
          phone_verified: true,
        })
        .eq("user_id", userId);

      // âœ… TRACKING: Disparar Lead com telefone verificado (melhora matching Meta)
      trackPhoneVerified({
        phone: phoneDigits,
        name: userName,
        userId: userId
      }).catch(() => {}); // NÃ£o bloqueia se falhar

      // Enviar mensagem de boas-vindas via WhatsApp
      fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-welcome", phone: phoneDigits, name: userName || "" }),
      }).catch(() => {}); // NÃ£o bloqueia se falhar

      toast.success("WhatsApp verificado!");
      onComplete();
    } catch {
      toast.error("Erro de conexao. Tente novamente.");
    }

    setIsLoading(false);
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    setCode("");
    await handleQuickSave();
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <a href="/">
            <Logo size="lg" />
          </a>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/80 p-8 animate-card-in">

          {step === "phone" && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                {userName ? `Ola, ${userName.split(" ")[0]}!` : "Quase la!"}
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Adicione seu WhatsApp para receber notificacoes
              </p>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-medium text-neutral-500">Seu WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => {
                        setPhone(formatPhone(e.target.value));
                        setError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleQuickSave()}
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${error ? "border-red-500" : ""}`}
                      autoFocus
                    />
                  </div>
                  {error && <p className="text-xs text-red-500">{error}</p>}
                </div>

                <button
                  onClick={handleQuickSave}
                  disabled={isLoading}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    \"Salvar e Continuar\"
                  )}
                </button><button onClick={handleSkip} className=\"w-full py-2 text-neutral-400 hover:text-neutral-600 text-xs transition-colors\">Pular e continuar depois</button><p className=\"text-xs text-center text-neutral-400\">
                  Opcional: melhora sua experiencia e seguranca
                </p>
              </div>
            </>
          )}

          {step === "code" && (
            <>
              <button
                onClick={() => { setStep("phone"); setCode(""); setError(""); }}
                className="flex items-center text-xs text-neutral-400 hover:text-neutral-600 mb-6"
              >
                <ArrowLeft size={14} className="mr-1" />
                Trocar numero
              </button>

              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                Digite o codigo
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Enviamos para <strong>{phone}</strong>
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
                    value={code}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setCode(val);
                      setError("");
                      if (val.length === 4) {
                        setTimeout(() => handleVerifyCode(val), 100);
                      }
                    }}
                    className={`text-center text-2xl tracking-[0.5em] h-14 font-mono rounded-xl border-neutral-200 ${error ? "border-red-500" : ""}`}
                  />
                  {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                </div>

                <button
                  onClick={() => handleVerifyCode()}
                  disabled={isLoading || code.length !== 4}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar"
                  )}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-xs text-neutral-400">
                      Reenviar em {countdown}s
                    </p>
                  ) : (
                    <button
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
        </div>

      </div>
    </div>
  );
}


