// LeadTracker - Coordenador principal do tracking do evento Lead
import { BrowserPixelProvider } from '../providers/BrowserPixelProvider';
import { RealCAPIProvider } from '../providers/RealCAPIProvider';
import { DeduplicationEngine } from '../core/DeduplicationEngine';
import { CookieManager } from '../utils/CookieManager';
import { IPDetector } from '../utils/IPDetector';
import { GeoEnrichment } from '../utils/GeoEnrichment';

// ✅ A função hashSHA256 foi removida para centralizar a lógica em GeoEnrichment

interface LeadTrackingOptions {
  eventId: string;
  value: number;
  currency: string;
  customData: any;
  source: string;
  geoData?: any; // 🌍 Dados de geolocalização opcionais
}

export class LeadTracker {
  // Executar tracking completo do Lead
  static async execute(options: LeadTrackingOptions): Promise<boolean> {
    console.log('🎯 TRACKING LEAD: ===== INICIANDO TRACKING SEM PII =====');

    try {
      // ✅ 1. VALIDAÇÃO INICIAL
      if (!options.eventId || !options.value || !options.currency) {
        console.error('❌ Dados obrigatórios faltando:', { eventId: !!options.eventId, value: !!options.value, currency: !!options.currency });
        return false;
      }

      // ✅ 2. GERAR DADOS ÚNICOS
      const eventId = options.eventId;
      const externalId = await DeduplicationEngine.getValidExternalId(); // ✅ Usar versão com cache e validação
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const eventTime = Math.floor(Date.now() / 1000); // ✅ EVENT TIME
      const eventSourceUrl = window.location.href; // ✅ EVENT SOURCE URL

      console.log('📊 Dados únicos gerados:', {
        eventId: eventId.substring(0, 20) + '...',
        externalId: externalId.substring(0, 20) + '...',
        eventTime: eventTime,
        eventSourceUrl: eventSourceUrl,
        isMobile: isMobile
      });

      // ✅ 3. OBTER COOKIES E DADOS DO CLIENTE COM VALIDAÇÃO (com fallback fbclid)
      const fbp = await CookieManager.getFbpWithPixelWait();
      const fbc = CookieManager.getFbcWithFallback(); // ✅ Agora com fallback para fbclid da URL
      const clientIP = await IPDetector.getClientIPForCAPI();

      // ✅ 3.1. GEO-ENRICHMENT: Usar dados passados ou buscar automaticamente
      const geoData = options.geoData || await GeoEnrichment.getGeoDataForCAPI(clientIP);

      // ✅ VALIDAÇÃO DE DADOS
      const hasValidFbp = fbp && fbp.length > 20;
      const hasValidFbc = fbc && fbc.length > 20;
      const hasValidIP = clientIP && IPDetector.isValidIP(clientIP);
      const hasGeoData = geoData && (geoData.ct || geoData.st || geoData.zp || geoData.country); // ✅ CORREÇÃO: Incluir country

      console.log('🍪 Cookies e dados obtidos:', {
        fbp: hasValidFbp ? fbp.substring(0, 20) + '...' : 'N/A',
        fbc: hasValidFbc ? fbc.substring(0, 20) + '...' : 'N/A',
        clientIP: hasValidIP ? clientIP.substring(0, 15) + '...' : 'N/A',
        geoData: hasGeoData ? `${geoData.ct?.substring(0, 8)}.../${geoData.st?.substring(0, 8)}.../${geoData.zp?.substring(0, 8)}.../${geoData.country?.substring(0, 8)}...` : 'N/A',
        dataQuality: {
          fbp: hasValidFbp ? 'valid' : 'missing',
          fbc: hasValidFbc ? 'valid' : 'missing',
          ip: hasValidIP ? 'valid' : 'missing',
          geo: hasGeoData ? 'valid' : 'missing'
        }
      });

      // ✅ 4. PREPARAR USER_DATA (SEM PII) COM VALIDAÇÃO E GEO-ENRICHMENT
      // 🌐 Formatar IP para Meta CAPI (IPv6 preferido) - usando IPDetector otimizado
    const formattedIP = hasValidIP ? IPDetector.formatIPForMeta(clientIP) : null;

      const userData = {
        external_id: externalId,
        client_user_agent: navigator.userAgent,
        ...(hasValidFbp && { fbp: fbp }),
        ...(hasValidFbc && { fbc: fbc }),
        ...(hasValidIP && { client_ip_address: formattedIP }),
        // 🌍 GEO-ENRICHMENT: Usar dados já hasheados de GeoEnrichment
        // ✅ CORREÇÃO CRÍTICA: Usar campos corretos do Meta CAPI (ct, st, zp, country)
        ...(hasGeoData && {
          ct: geoData.ct,
          st: geoData.st,
          zp: geoData.zp,
          country: geoData.country
        })
      };

      // ✅ 5. PREPARAR CUSTOM_DATA COM PARÂMETROS OFICIAIS
      const customData = {
        ...options.customData
      };

      // ✅ 6. DUAL TRACKING (PIXEL + CAPI) COM ERROR HANDLING
      let pixelSuccess = false;
      let capiSuccess = false;
      let pixelAttempts = 0;
      let capiAttempts = 0;
      const maxAttempts = 3;
      // Retry automático para Pixel
      while (!pixelSuccess && pixelAttempts < maxAttempts) {
        try {
          pixelSuccess = BrowserPixelProvider.trackEvent('Lead', {
            content_name: 'lead_paisagismo_personalizado',
            content_category: 'landscaping_lead',
            source: 'whatsapp_form_optimized',
            value: options.value,
            currency: options.currency
          }, {
            eventID: eventId
          });
          if (!pixelSuccess) throw new Error('Pixel não retornou sucesso');
        } catch (error) {
          pixelAttempts++;
          console.error(`❌ Erro no Pixel Lead (tentativa ${pixelAttempts}):`, error);
          if (pixelAttempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
      }
      // Retry automático para CAPI
      while (!capiSuccess && capiAttempts < maxAttempts) {
        try {
          const capiPayload = RealCAPIProvider.prepareCAPIPayload('Lead', eventId, userData, customData);
          capiSuccess = await RealCAPIProvider.sendEvent(capiPayload);
          if (!capiSuccess) throw new Error('CAPI não retornou sucesso');
        } catch (error) {
          capiAttempts++;
          console.error(`❌ Erro no CAPI Lead (tentativa ${capiAttempts}):`, error);
          if (capiAttempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
      }

      // ✅ 7. RESULTADO FINAL COM QUALIDADE
      const overallSuccess = pixelSuccess || capiSuccess;
      const dataQuality = this.calculateDataQualityScore(hasValidFbp, hasValidFbc, hasValidIP, hasGeoData);

      console.log('🎯 TRACKING LEAD: ===== RESULTADO FINAL =====');
      console.log('📊 Resultado:', {
        pixelSuccess,
        capiSuccess,
        overallSuccess,
        eventId: eventId,
        externalId: externalId.substring(0, 20) + '...',
        eventTime: eventTime,
        eventSourceUrl: eventSourceUrl,
        dataQuality: dataQuality,
        hasValidFbp,
        hasValidFbc,
        hasValidIP,
        hasGeoData,
        geoLocation: hasGeoData ? `${geoData.ct.substring(0, 8)}.../${geoData.st.substring(0, 8)}.../${geoData.zp.substring(0, 8)}.../${geoData.country.substring(0, 8)}... (já hasheado)` : 'N/A',
        isMobile: isMobile
      });

      return overallSuccess;

    } catch (error) {
      console.error('❌ TRACKING LEAD: Erro crítico:', error);
      return false;
    }
  }

  // ✅ CALCULAR SCORE DE QUALIDADE DOS DADOS (incluindo geo-data)
  private static calculateDataQualityScore(hasFbp: boolean, hasFbc: boolean, hasIP: boolean, hasGeoData: boolean): number {
    let score = 0;
    if (hasFbp) score += 25;  // Reduzido para acomodar geo
    if (hasFbc) score += 25;  // Reduzido para acomodar geo
    if (hasIP) score += 30;   // Reduzido para acomodar geo
    if (hasGeoData) score += 20;  // Novo: dados de geolocalização
    return score;
  }
}
