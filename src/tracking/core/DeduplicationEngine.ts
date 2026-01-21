// DeduplicationEngine V2.0 - Otimizado para Meta Attribution
export class DeduplicationEngine {
  private static readonly EXTERNAL_ID_KEY = 'external_id';
  private static readonly EXTERNAL_ID_CREATED_KEY = 'external_id_created';
  private static readonly EXTERNAL_ID_VALIDITY_HOURS = 24;

  // ✅ Cache em memória para evitar SHA256 repetido
  private static _cachedExternalId: string | null = null;
  private static _cacheTimestamp: number | null = null;

  // ✅ CORREÇÃO RACE CONDITION: Mutex para geração de External ID
  private static _generationPromise: Promise<string> | null = null;

  // ✅ Cache de event_id para garantir consistência Pixel/CAPI
  private static _eventIdCache: Map<string, string> = new Map();
  private static _eventIdCacheTimestamp: number = Date.now();

  // ✅ Contador de eventos para garantir unicidade
  private static _eventCounters: Map<string, number> = new Map();
  // ✅ CORRIGIDO: Gerar event_id determinístico para consistência Pixel/CAPI
  static async generateEventId(eventType: string = 'lead'): Promise<string> {
    const prefix = eventType.toLowerCase().replace(/[^a-z]/g, '');
    const sessionId = this.getOrCreateSessionId();

    // ✅ CRÍTICO: Usar cache para garantir mesmo ID para o mesmo evento
    // Limpar cache se passou mais de 1 hora (evitar memory leak)
    const now = Date.now();
    if (now - this._eventIdCacheTimestamp > 60 * 60 * 1000) {
      this._eventIdCache.clear();
      this._eventIdCacheTimestamp = now;
    }

    // Criar chave única para o evento baseada em tipo e sessão
    const eventKey = `${prefix}_${sessionId}`;

    // Verificar se já existe no cache
    if (this._eventIdCache.has(eventKey)) {
      return this._eventIdCache.get(eventKey)!;
    }

    // Gerar novo ID usando timestamp fixo para consistência
    const timestamp = Math.floor(now / 1000);
    const deterministicData = `${prefix}_${timestamp}_${sessionId}`;

    // ✅ USAR SHA256 REAL para garantir unicidade e evitar colisões
    const fullHash = await this.hashSHA256(deterministicData);
    const eventId = `evt_${fullHash.substring(0, 16)}`;

    // Armazenar no cache
    this._eventIdCache.set(eventKey, eventId);

    return eventId;
  }

  // Gerar external_id com hash SHA256 para melhor atribuição Meta
  static async generateExternalId(): Promise<string> {
    let externalId = sessionStorage.getItem('external_id');

    if (!externalId) {
      // Gerar ID base mais robusto
      const timestamp = Date.now();
      const randomPart = Math.random().toString(36).substr(2, 12);
      const sessionId = this.getOrCreateSessionId();
      const baseId = `${timestamp}_${randomPart}_${sessionId}`;

      // Aplicar hash SHA256 para formato consistente
      externalId = await this.hashSHA256(baseId);

      sessionStorage.setItem('external_id', externalId);
      sessionStorage.setItem('external_id_created', timestamp.toString());
    }

    return externalId;
  }

  // Gerar hash SHA256 para external_id
  static async hashSHA256(text: string): Promise<string> {
    // ✅ CORREÇÃO: Verificar se crypto.subtle está disponível (não funciona em HTTP)
    if (typeof crypto === 'undefined' || !crypto.subtle) {
      // Fallback: gerar hash simples para desenvolvimento (HTTP)
      console.warn('⚠️ crypto.subtle não disponível (HTTP). Usando fallback.');
      let hash = 0;
      for (let i = 0; i < text.length; i++) {
        const char = text.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      const fallbackHash = Math.abs(hash).toString(16).padStart(16, '0');
      return fallbackHash.repeat(4); // 64 chars para manter formato
    }

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (error) {
      console.error('❌ Erro ao gerar hash SHA256:', error);
      // Fallback em caso de erro
      return Math.random().toString(16).substring(2).padEnd(64, '0');
    }
  }

  // ✅ Validação de formato do external_id
  static validateExternalId(externalId: string): boolean {
    return externalId && externalId.length === 64 && /^[a-f0-9]{64}$/.test(externalId);
  }

  // ✅ Obter e incrementar contador de eventos por tipo
  static getAndIncrementEventCounter(eventType: string): number {
    const currentCount = this._eventCounters.get(eventType) || 0;
    const newCount = currentCount + 1;
    this._eventCounters.set(eventType, newCount);
    return newCount;
  }

  // Gerar ou recuperar session ID único
  static getOrCreateSessionId(): string {
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
      sessionStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  }

  // Verificar se external_id precisa ser renovado (24h)
  static shouldRefreshExternalId(): boolean {
    const created = sessionStorage.getItem('external_id_created');
    if (!created) return true;

    const createdTime = parseInt(created);
    const now = Date.now();
    const hoursPassed = (now - createdTime) / (1000 * 60 * 60);

    return hoursPassed >= 24; // Renovar após 24 horas
  }

  // ✅ CORRIGIDO: Obter external_id válido SEM RACE CONDITIONS
  static async getValidExternalId(): Promise<string> {
    // ✅ MUTEX PATTERN: Se já está gerando, aguardar a mesma Promise
    if (this._generationPromise) {
      console.log('🔄 Aguardando geração de External ID em andamento...');
      return this._generationPromise;
    }

    // ✅ Verificar cache em memória primeiro (mais rápido)
    if (this._cachedExternalId && this._cacheTimestamp) {
      const age = (Date.now() - this._cacheTimestamp) / (1000 * 60 * 60);
      if (age < 24 && this.validateExternalId(this._cachedExternalId)) {
        return this._cachedExternalId;
      }
    }

    // ✅ Criar Promise para geração thread-safe
    this._generationPromise = this._generateExternalIdSafe();

    try {
      const result = await this._generationPromise;
      return result;
    } finally {
      // ✅ Limpar Promise após conclusão
      this._generationPromise = null;
    }
  }

  // ✅ NOVO: Geração thread-safe de External ID
  private static async _generateExternalIdSafe(): Promise<string> {
    console.log('🆔 Gerando External ID thread-safe...');

    // ✅ Verificar sessionStorage
    if (this.shouldRefreshExternalId()) {
      this.clearExternalId();
      this._cachedExternalId = null;
      this._cacheTimestamp = null;
    }

    // Tentar obter do sessionStorage
    const existingId = sessionStorage.getItem('external_id');
    if (existingId && this.validateExternalId(existingId)) {
      // ✅ Atualizar cache atomicamente
      this._cachedExternalId = existingId;
      this._cacheTimestamp = Date.now();
      console.log('✅ External ID recuperado do sessionStorage');
      return existingId;
    }

    // ✅ Gerar novo se necessário
    const externalId = await this.generateExternalId();

    // ✅ Validar o ID gerado
    if (!this.validateExternalId(externalId)) {
      throw new Error('Falha na geração de external_id válido');
    }

    // ✅ Atualizar cache atomicamente
    this._cachedExternalId = externalId;
    this._cacheTimestamp = Date.now();

    console.log('✅ External ID gerado com sucesso (thread-safe)');
    return externalId;
  }

  // Verificar se já existe external_id válido
  static hasExistingExternalId(): boolean {
    const externalId = sessionStorage.getItem('external_id');
    const created = sessionStorage.getItem('external_id_created');

    if (!externalId || !created) return false;

    // Verificar se não expirou
    return !this.shouldRefreshExternalId();
  }

  // Limpar external_id e dados relacionados
  static clearExternalId(): void {
    sessionStorage.removeItem('external_id');
    sessionStorage.removeItem('external_id_created');
    this._cachedExternalId = null;
    this._cacheTimestamp = null;
  }

  // Obter informações de debug do external_id
  static getExternalIdInfo(): {
    id: string | null;
    created: number | null;
    age: number;
    isValid: boolean;
    needsRefresh: boolean;
  } {
    const id = sessionStorage.getItem('external_id');
    const createdStr = sessionStorage.getItem('external_id_created');
    const created = createdStr ? parseInt(createdStr) : null;
    const age = created ? (Date.now() - created) / (1000 * 60 * 60) : 0;

    return {
      id,
      created,
      age,
      isValid: !!id && !!created,
      needsRefresh: this.shouldRefreshExternalId()
    };
  }
}
