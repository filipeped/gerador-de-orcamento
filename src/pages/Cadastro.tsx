import { useState, useEffect, useRef } from \"react\";
import { Link, useNavigate } from \"react-router-dom\";
import { Eye, EyeOff, Lock, User, Phone, Loader2, ArrowLeft, CheckCircle2, MessageCircle, Mail } from \"lucide-react\";
import { trackPageView } from \"@/services/metaPixel\";
import { Button } from \"@/components/ui/button\";
import { Input } from \"@/components/ui/input\";
import { Label } from \"@/components/ui/label\";
import { Checkbox } from \"@/components/ui/checkbox\";
import { Logo } from \"@/components/Logo\";
import { toast } from \"sonner\";
import { useAuth } from \"@/contexts/AuthContext\";
import { supabase } from \"@/lib/supabase\";
import { DeduplicationEngine } from \"@/tracking/core/DeduplicationEngine\";
import { BrowserPixelProvider } from \"@/tracking/providers/BrowserPixelProvider\";
import { RealCAPIProvider } from \"@/tracking/providers/RealCAPIProvider\";
import { CookieManager } from \"@/tracking/utils/CookieManager\";
import { IPDetector } from \"@/tracking/utils/IPDetector\";
import { GeoEnrichment } from \"@/tracking/utils/GeoEnrichment\";

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  code?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}

// Funcao para hash SHA256 (para enviar dados hasheados ao Meta)
async function hashSHA256(value: string): Promise<string> {
  if (!value || typeof value !== \"string\") return \"\";
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(value.toLowerCase().trim());
    const hashBuffer = await crypto.subtle.digest(\"SHA-256\", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, \"0\")).join(\"\");
  } catch {
    return \"\";
  }
}

// Funcao para tracking de Lead com dados do usuario
async function trackLeadWithUserData(userData: { name: string; phone: string; email?: string }) {
  try {
    console.log(\"LEAD CADASTRO: Iniciando tracking com dados do usuario...\");

    const eventId = await DeduplicationEngine.generateEventId(\"lead\");
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    let phoneDigits = userData.phone.replace(/\D/g, \"\");
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      phoneDigits = \"55\" + phoneDigits;
    }
    const hashedPhone = await hashSHA256(phoneDigits);
    const hashedEmail = userData.email ? await hashSHA256(userData.email.toLowerCase().trim()) : \"\";

    const nameParts = userData.name.trim().split(\" \");
    const firstName = (nameParts[0] || \"\").toLowerCase().trim();
    const lastName = (nameParts.length > 1 ? nameParts[nameParts.length - 1] : \"\").toLowerCase().trim();
    const hashedFirstName = await hashSHA256(firstName);
    const hashedLastName = await hashSHA256(lastName);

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
      content_name: \"cadastro_jardinei\",
      content_category: \"signup\",
      value: 10,
      currency: \"BRL\"
    };

    const pixelUserData: Record<string, string> = {};
    if (hashedPhone) pixelUserData.ph = hashedPhone;
    if (hashedEmail) pixelUserData.em = hashedEmail;
    if (hashedFirstName) pixelUserData.fn = hashedFirstName;
    if (hashedLastName) pixelUserData.ln = hashedLastName;

    try {
      BrowserPixelProvider.trackEvent(\"Lead\", customData, { eventID: eventId }, pixelUserData);
    } catch (err) {
      console.error(\"Erro Pixel Lead:\", err);
    }

    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload(\"Lead\", eventId, capiUserData, customData);
      await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error(\"Erro CAPI Lead:\", err);
    }

    return true;
  } catch (error) {
    console.error(\"LEAD CADASTRO: Erro critico:\", error);
    return false;
  }
}

// Tracking CompleteRegistration
async function trackCompleteRegistration(userData: { name: string; phone: string; email?: string }) {
  try {
    const eventId = await DeduplicationEngine.generateEventId(\"complete_reg\");
    const externalId = await DeduplicationEngine.getValidExternalId();
    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    let phoneDigits = userData.phone.replace(/\D/g, \"\");
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      phoneDigits = \"55\" + phoneDigits;
    }
    const hashedPhone = await hashSHA256(phoneDigits);
    const hashedEmail = userData.email ? await hashSHA256(userData.email.toLowerCase().trim()) : \"\";
    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;

    const nameParts = userData.name.trim().split(\" \");
    const firstName = (nameParts[0] || \"\").toLowerCase().trim();
    const lastName = (nameParts.length > 1 ? nameParts[nameParts.length - 1] : \"\").toLowerCase().trim();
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

    const hashNum = parseInt(eventId.replace(/\D/g, \"\").substring(0, 8) || \"12345678\", 10);
    const dynamicValue = 1 + (hashNum % 100);
    
    const customData = {
      content_name: \"cadastro_completo_jardinei\",
      status: \"registered\",
      value: dynamicValue,
      currency: \"BRL\"
    };

    const pixelUserData: Record<string, string> = {};
    if (hashedPhone) pixelUserData.ph = hashedPhone;
    if (hashedEmail) pixelUserData.em = hashedEmail;
    if (hashedFirstName) pixelUserData.fn = hashedFirstName;
    if (hashedLastName) pixelUserData.ln = hashedLastName;

    try {
      BrowserPixelProvider.trackEvent(\"CompleteRegistration\", customData, { eventID: eventId }, pixelUserData);
    } catch (err) {
      console.error(\"Erro Pixel CompleteRegistration:\", err);
    }

    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload(\"CompleteRegistration\", eventId, capiUserData, customData);
      await RealCAPIProvider.sendEvent(capiPayload);
    } catch (err) {
      console.error(\"Erro CAPI CompleteRegistration:\", err);
    }

    return true;
  } catch (error) {
    console.error(\"COMPLETE REGISTRATION: Erro critico:\", error);
    return false;
  }
}

type Step = \"phone\" | \"code\" | \"details\";

export default function Cadastro() {
  const navigate = useNavigate();
  const { register, login } = useAuth();
  const [step, setStep] = useState<Step>(\"details\");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [verificationToken, setVerificationToken] = useState(\"\");

  const [formData, setFormData] = useState({
    name: \"\",
    email: \"\",
    phone: \"\",
    password: \"\",
    confirmPassword: \"\",
    acceptTerms: false,
  });

  const hasTracked = useRef(false);

  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
    }
  }, []);

  const formatPhone = (value: string) => {
    let numbers = value.replace(/\D/g, \"\");
    if (!numbers) return \"\";
    if (numbers.length > 11 && numbers.startsWith(\"55\")) numbers = numbers.slice(2);
    numbers = numbers.slice(0, 11);
    if (numbers.length <= 2) return `(${numbers}`;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
  };

  const updateField = (field: keyof typeof formData, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as keyof FormErrors]) setErrors({ ...errors, [field]: undefined });
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = \"Nome e obrigatorio\";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = \"Nome deve ter pelo menos 3 caracteres\";
    }

    if (!formData.email.trim()) {
      newErrors.email = \"Email e obrigatorio\";
    } else if (!formData.email.includes(\"@\")) {
      newErrors.email = \"Email invalido\";
    }

    if (!formData.password) {
      newErrors.password = \"Senha e obrigatoria\";
    } else if (formData.password.length < 8) {
      newErrors.password = \"Senha deve ter pelo menos 8 caracteres\";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = \"Confirme sua senha\";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = \"As senhas nao coincidem\";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = \"Voce deve aceitar os termos\";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    const userEmail = formData.email.trim();
    const phoneDigits = formData.phone ? formData.phone.replace(/\D/g, \"\") : \"\";

    try {
      const result = await register(formData.name, userEmail, formData.password, phoneDigits);
      if (result.success) {
        const trackingData = { name: formData.name, phone: phoneDigits, email: userEmail };
        await Promise.all([
          trackLeadWithUserData(trackingData),
          trackCompleteRegistration(trackingData)
        ]).catch(() => {});
        
        navigate(\"/propostas\");
      } else {
        toast.error(result.error || \"Erro ao criar conta\");
      }
    } catch (error) {
      toast.error(\"Erro de conexao. Tente novamente.\");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className=\"min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8\">
      <div className=\"sm:mx-auto sm:w-full sm:max-w-md\">
        <div className=\"flex justify-center mb-8\">
          <Link to=\"/\">
            <Logo size=\"lg\" />
          </Link>
        </div>

        <div className=\"bg-white rounded-2xl shadow-sm border border-neutral-200/80 p-8 animate-card-in\">
          <h2 className=\"text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2\">
            Crie sua conta gratis
          </h2>
          <p className=\"text-sm text-neutral-500 text-center mb-8\">
            Preencha seus dados para comecar
          </p>

          <form onSubmit={handleCreateAccount} className=\"space-y-5\">
            <div className=\"space-y-1.5\">
              <label htmlFor=\"name\" className=\"text-xs font-medium text-neutral-500\">Seu nome</label>
              <div className=\"relative\">
                <User className=\"absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4\" />
                <Input
                  id=\"name\"
                  type=\"text\"
                  placeholder=\"Joao Silva\"
                  value={formData.name}
                  onChange={(e) => updateField(\"name\", e.target.value)}
                  className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.name ? \"border-red-500\" : \"\"}`}
                  disabled={isLoading}
                  autoFocus
                />
              </div>
              {errors.name && <p className=\"text-xs text-red-500\">{errors.name}</p>}
            </div>

            <div className=\"space-y-1.5\">
              <label htmlFor=\"phone\" className=\"text-xs font-medium text-neutral-500\">
                WhatsApp <span className=\"text-neutral-400\">(opcional)</span>
              </label>
              <div className=\"relative\">
                <Phone className=\"absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4\" />
                <Input
                  id=\"phone\"
                  type=\"tel\"
                  placeholder=\"(11) 99999-9999\"
                  value={formData.phone}
                  onChange={(e) => updateField(\"phone\", formatPhone(e.target.value))}
                  className=\"pl-10 h-12 rounded-xl border-neutral-200 text-base\"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className=\"space-y-1.5\">
              <label htmlFor=\"email\" className=\"text-xs font-medium text-neutral-500\">Email</label>
              <div className=\"relative\">
                <Mail className=\"absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4\" />
                <Input
                  id=\"email\"
                  type=\"email\"
                  placeholder=\"seu@email.com\"
                  value={formData.email}
                  onChange={(e) => updateField(\"email\", e.target.value)}
                  className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.email ? \"border-red-500\" : \"\"}`}
                  disabled={isLoading}
                />
              </div>
              {errors.email && <p className=\"text-xs text-red-500\">{errors.email}</p>}
            </div>

            <div className=\"space-y-1.5\">
              <label htmlFor=\"password\" className=\"text-xs font-medium text-neutral-500\">Crie uma senha</label>
              <div className=\"relative\">
                <Lock className=\"absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4\" />
                <Input
                  id=\"password\"
                  type={showPassword ? \"text\" : \"password\"}
                  placeholder=\"Minimo 8 caracteres\"
                  value={formData.password}
                  onChange={(e) => updateField(\"password\", e.target.value)}
                  className={`pl-10 pr-10 h-12 rounded-xl border-neutral-200 text-base ${errors.password ? \"border-red-500\" : \"\"}`}
                  disabled={isLoading}
                />
                <button
                  type=\"button\"
                  onClick={() => setShowPassword(!showPassword)}
                  className=\"absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600\"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className=\"text-xs text-red-500\">{errors.password}</p>}
            </div>

            <div className=\"space-y-1.5\">
              <label htmlFor=\"confirmPassword\" className=\"text-xs font-medium text-neutral-500\">Confirmar senha</label>
              <div className=\"relative\">
                <Lock className=\"absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4\" />
                <Input
                  id=\"confirmPassword\"
                  type={showPassword ? \"text\" : \"password\"}
                  placeholder=\"Repita a senha\"
                  value={formData.confirmPassword}
                  onChange={(e) => updateField(\"confirmPassword\", e.target.value)}
                  className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${errors.confirmPassword ? \"border-red-500\" : \"\"}`}
                  disabled={isLoading}
                />
              </div>
              {errors.confirmPassword && <p className=\"text-xs text-red-500\">{errors.confirmPassword}</p>}
            </div>

            <div className=\"flex items-start space-x-2 py-2\">
              <Checkbox
                id=\"terms\"
                checked={formData.acceptTerms}
                onCheckedChange={(checked) => updateField(\"acceptTerms\", checked === true)}
                className=\"mt-1\"
              />
              <Label htmlFor=\"terms\" className=\"text-xs text-neutral-500 leading-normal cursor-pointer\">
                Li e aceito os <Link to=\"/termos\" className=\"text-primary hover:underline\">Termos de Uso</Link> e <Link to=\"/privacidade\" className=\"text-primary hover:underline\">Politica de Privacidade</Link>
              </Label>
            </div>
            {errors.acceptTerms && <p className=\"text-xs text-red-500\">{errors.acceptTerms}</p>}

            <Button type=\"submit\" className=\"w-full h-12 rounded-full text-sm font-medium\" disabled={isLoading}>
              {isLoading ? <Loader2 className=\"mr-2 h-4 w-4 animate-spin\" /> : \"Criar conta\"}
            </Button>

            <p className=\"text-center text-sm text-neutral-500\">
              Ja tem conta? <Link to=\"/login\" className=\"text-primary font-medium hover:underline\">Entrar</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
