import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { SESSION_STORAGE_KEY } from "@/lib/supabase";
import { DeduplicationEngine } from "@/tracking/core/DeduplicationEngine";
import { BrowserPixelProvider } from "@/tracking/providers/BrowserPixelProvider";
import { RealCAPIProvider } from "@/tracking/providers/RealCAPIProvider";
import { CookieManager } from "@/tracking/utils/CookieManager";
import { IPDetector } from "@/tracking/utils/IPDetector";
import { GeoEnrichment } from "@/tracking/utils/GeoEnrichment";

// Função para hash SHA256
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

// Tracking CompleteRegistration - cadastro completo
async function trackCompleteRegistration(userData: { email: string; name?: string }) {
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
      console.log('✅ CompleteRegistration Pixel:', pixelSuccess);
    } catch (err) {
      console.error('❌ Erro Pixel CompleteRegistration:', err);
    }

    // Disparar CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('CompleteRegistration', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
      console.log('✅ CompleteRegistration CAPI:', capiSuccess);
    } catch (err) {
      console.error('❌ Erro CAPI CompleteRegistration:', err);
    }

    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('❌ COMPLETE REGISTRATION: Erro crítico:', error);
    return false;
  }
}

// Tracking StartTrial - início do período de teste
async function trackStartTrial(userData: { email: string; name?: string }) {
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
      predicted_ltv: 500, // Valor estimado do cliente
      value: 0,
      currency: 'BRL'
    };

    // Disparar Pixel
    let pixelSuccess = false;
    try {
      pixelSuccess = BrowserPixelProvider.trackEvent('StartTrial', customData, { eventID: eventId });
      console.log('✅ StartTrial Pixel:', pixelSuccess);
    } catch (err) {
      console.error('❌ Erro Pixel StartTrial:', err);
    }

    // Disparar CAPI
    let capiSuccess = false;
    try {
      const capiPayload = RealCAPIProvider.prepareCAPIPayload('StartTrial', eventId, capiUserData, customData);
      capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
      console.log('✅ StartTrial CAPI:', capiSuccess);
    } catch (err) {
      console.error('❌ Erro CAPI StartTrial:', err);
    }

    return pixelSuccess || capiSuccess;
  } catch (error) {
    console.error('❌ START TRIAL: Erro crítico:', error);
    return false;
  }
}

// Tracking de Lead para cadastro via Google
async function trackGoogleSignupLead(userData: { email: string; name?: string }) {
  try {
    // Verificar se já disparou Lead nesta sessão (evitar duplicata)
    const leadTrackedKey = `lead_tracked_${userData.email}`;
    if (sessionStorage.getItem(leadTrackedKey)) {
      console.log('🎯 Lead Google: Já disparado nesta sessão, ignorando...');
      return false;
    }

    console.log('🎯 LEAD GOOGLE: Iniciando tracking...');

    const eventId = await DeduplicationEngine.generateEventId('lead_google');
    const externalId = await DeduplicationEngine.getValidExternalId();

    const fbp = await CookieManager.getFbpWithPixelWait();
    const fbc = CookieManager.getFbcWithFallback();
    const clientIP = await IPDetector.getClientIPForCAPI();
    const geoData = await GeoEnrichment.getGeoDataForCAPI(clientIP);

    // Hashear dados
    const hashedEmail = await hashSHA256(userData.email);

    // Extrair nome do Google (se disponível)
    let hashedFirstName = '';
    let hashedLastName = '';
    if (userData.name) {
      const nameParts = userData.name.trim().split(' ');
      hashedFirstName = await hashSHA256(nameParts[0] || '');
      hashedLastName = await hashSHA256(nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
    }

    console.log('📊 Dados Google hasheados para CAPI:', {
      email: hashedEmail.substring(0, 16) + '...',
      firstName: hashedFirstName ? hashedFirstName.substring(0, 16) + '...' : 'N/A',
      lastName: hashedLastName ? hashedLastName.substring(0, 16) + '...' : 'N/A'
    });

    const formattedIP = clientIP ? IPDetector.formatIPForMeta(clientIP) : null;
    const capiUserData: Record<string, any> = {
      external_id: externalId,
      client_user_agent: navigator.userAgent,
      ...(fbp && { fbp }),
      ...(fbc && { fbc }),
      ...(formattedIP && { client_ip_address: formattedIP }),
      ...(hashedEmail && { em: hashedEmail }),
      ...(hashedFirstName && { fn: hashedFirstName }),
      ...(hashedLastName && { ln: hashedLastName }),
      ...(geoData?.ct && { ct: geoData.ct }),
      ...(geoData?.st && { st: geoData.st }),
      ...(geoData?.zp && { zp: geoData.zp }),
      ...(geoData?.country && { country: geoData.country }),
    };

    const customData = {
      content_name: 'cadastro_google_jardinei',
      content_category: 'signup_google',
      value: 10,
      currency: 'BRL'
    };

    // Disparar Pixel COM RETRY
    let pixelSuccess = false;
    const maxAttempts = 3;
    let pixelAttempts = 0;

    while (!pixelSuccess && pixelAttempts < maxAttempts) {
      try {
        pixelSuccess = BrowserPixelProvider.trackEvent('Lead', customData, { eventID: eventId });
        if (!pixelSuccess) throw new Error('Pixel não retornou sucesso');
        console.log('✅ Lead Google Pixel:', pixelSuccess);
      } catch (err) {
        pixelAttempts++;
        console.error(`❌ Erro Pixel Lead Google (tentativa ${pixelAttempts}/${maxAttempts}):`, err);
        if (pixelAttempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 300 * pixelAttempts));
        }
      }
    }

    // Disparar CAPI COM RETRY
    let capiSuccess = false;
    let capiAttempts = 0;

    while (!capiSuccess && capiAttempts < maxAttempts) {
      try {
        const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, capiUserData, customData);
        capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
        if (!capiSuccess) throw new Error('CAPI não retornou sucesso');
        console.log('✅ Lead Google CAPI:', capiSuccess);
      } catch (err) {
        capiAttempts++;
        console.error(`❌ Erro CAPI Lead Google (tentativa ${capiAttempts}/${maxAttempts}):`, err);
        if (capiAttempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 300 * capiAttempts));
        }
      }
    }

    // Marcar como disparado nesta sessão
    sessionStorage.setItem(leadTrackedKey, 'true');

    console.log('🎯 LEAD GOOGLE: Resultado:', { pixelSuccess, capiSuccess });
    return pixelSuccess || capiSuccess;

  } catch (error) {
    console.error('❌ LEAD GOOGLE: Erro crítico:', error);
    return false;
  }
}

export default function AuthCallback() {
  const [status, setStatus] = useState<string>("Autenticando...");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleAuth = () => {
      console.log("AuthCallback - URL:", window.location.href);

      // Get tokens from hash
      const hash = window.location.hash;
      if (hash && hash.includes("access_token")) {
        setStatus("Processando tokens...");

        const hashParams = new URLSearchParams(hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const expiresAt = hashParams.get("expires_at");
        const expiresIn = hashParams.get("expires_in");

        console.log("AuthCallback - Found tokens:", !!accessToken, !!refreshToken);

        if (accessToken && refreshToken) {
          // Decode JWT to get user info
          try {
            const payload = JSON.parse(atob(accessToken.split('.')[1]));
            console.log("AuthCallback - Token payload:", payload.email);

            // Build session object in Supabase format
            const session = {
              access_token: accessToken,
              refresh_token: refreshToken,
              expires_at: parseInt(expiresAt || "0"),
              expires_in: parseInt(expiresIn || "3600"),
              token_type: "bearer",
              user: {
                id: payload.sub,
                email: payload.email,
                app_metadata: payload.app_metadata,
                user_metadata: payload.user_metadata,
                aud: payload.aud,
                role: payload.role,
              }
            };

            // Store in localStorage (Supabase format)
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
            console.log("AuthCallback - Session saved to localStorage");

            // 🎯 TRACKING: Disparar eventos de conversão para cadastro via Google
            const userName = payload.user_metadata?.full_name || payload.user_metadata?.name || '';
            const trackingData = { email: payload.email, name: userName };

            // 1. Lead (interesse)
            trackGoogleSignupLead(trackingData).then((success) => {
              console.log('🎯 Lead tracking Google:', success ? 'sucesso' : 'falhou/duplicado');
            });

            // 2. CompleteRegistration (cadastro completo)
            trackCompleteRegistration(trackingData).then((success) => {
              console.log('✅ CompleteRegistration tracking:', success ? 'sucesso' : 'falhou');
            });

            // 3. StartTrial (início do trial de 7 dias)
            trackStartTrial(trackingData).then((success) => {
              console.log('🚀 StartTrial tracking:', success ? 'sucesso' : 'falhou');
            });

            setStatus("Login realizado! Redirecionando...");

            // Redirect without hash (clean URL)
            setTimeout(() => {
              window.location.href = "/propostas";
            }, 500);
            return;

          } catch (err) {
            console.error("AuthCallback - Error parsing token:", err);
          }
        }
      }

      // Nothing worked
      setStatus("Erro na autenticação. Tente novamente.");
      setHasError(true);
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
    };

    handleAuth();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-4">
        {!hasError && <Loader2 className="w-8 h-8 animate-spin text-primary" />}
        <p className={`text-center px-4 ${hasError ? "text-destructive" : "text-muted-foreground"}`}>
          {status}
        </p>
      </div>
    </div>
  );
}
