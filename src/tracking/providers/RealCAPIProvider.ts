// RealCAPIProvider - Gerenciamento do envio de eventos via CAPI
export class RealCAPIProvider {
  private static readonly CAPI_URL = "https://cap.jardinei.com/api/events";
  private static readonly ACCESS_TOKEN = "EAAQfmxkTTZCcBQtOrgALugR9F8Ju1Qaz5aS67CFYaG05fY0wkSxuYk6jZCTNZBSyPvdR0QZAn3cA6gNi7FIdCkokmbTRPZAPtA94ZAHPyj4udXBVD75QAVz3XPZBvbzfPx5mh6zY3mZC8ReIOnXhKpwVY3wkJEfyrgNititqfBrbaQTDJRnhsoA2fhV1QsjAjQZDZD";

  // Eventos que devem ir pro CAPI (dual tracking completo)
  private static readonly CONVERSION_EVENTS = [
    'PageView',          // Visualização de página
    'ViewContent',       // Visualização de conteúdo
    'Lead',              // Cadastro
    'CompleteRegistration', // Registro completo
    'Purchase',          // Compra/Pagamento
    'Subscribe',         // Assinatura
    'StartTrial',        // Início de trial
    'InitiateCheckout',  // Início de checkout
  ];

  // Enviar evento via CAPI
  static async sendEvent(eventData: any): Promise<boolean> {
    try {
      const eventName = eventData?.data?.[0]?.event_name;

      // Skip CAPI em domínios não-jardinei para evitar erro de CORS
      const currentDomain = window.location.hostname;
      if (!currentDomain.includes('jardinei.com') && !currentDomain.includes('localhost')) {
        console.log('⏭️ CAPI ignorado - domínio:', currentDomain);
        return true;
      }

      // Filtrar: só eventos de conversão vão pro CAPI
      if (!this.CONVERSION_EVENTS.includes(eventName)) {
        console.log(`⏭️ CAPI ignorado - evento "${eventName}" não é conversão (só Pixel)`);
        return true;
      }

      console.log('🔄 Enviando evento para CAPI...', {
        eventName: eventData?.data?.[0]?.event_name,
        eventId: eventData?.data?.[0]?.event_id,
        timestamp: new Date().toISOString()
      });

      // Verificar se os dados do evento estão completos
      if (!eventData?.data?.[0]?.event_name) {
        console.error('❌ Dados do evento incompletos:', eventData);
        return false;
      }

      const response = await fetch(this.CAPI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
        keepalive: true  // ✅ META BEST PRACTICE: Garante que request completa mesmo após redirect
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Evento enviado para CAPI com sucesso:', {
        eventName: eventData?.data?.[0]?.event_name,
        eventId: eventData?.data?.[0]?.event_id,
        response: result
      });
      return true;

    } catch (error) {
      console.error('❌ Erro ao enviar evento para CAPI:', error);
      return false;
    }
  }

  // Preparar payload do CAPI - APENAS PARÂMETROS OFICIAIS DA META
  static prepareCAPIPayload(eventName: string, eventId: string, userData: any, customData: any): any {
    return {
      data: [{
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        user_data: userData,
        custom_data: customData,
        event_source_url: "https://www.jardinei.com",
        action_source: 'website'
      }],
      pixel_id: '888149620416465'
    };
  }
}
