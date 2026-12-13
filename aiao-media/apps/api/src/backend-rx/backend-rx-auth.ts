export interface BackendAiaoRxAuth {
  accessToken: string;
  userId: string;
  expiresAt: number;
}

export type BackendAiaoRxAuthRefresh = () => Promise<BackendAiaoRxAuth>;

export class BackendAiaoRxAccessError extends Error {}

export function isBackendServiceKey(accessToken: string): boolean {
  if (accessToken.startsWith('sb_secret_')) return true;
  const parts = accessToken.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { role?: unknown };
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

function assertBackendAiaoRxAuthShape(auth: BackendAiaoRxAuth): void {
  if (!auth.accessToken) throw new Error('backend AiaoRx access token is required');
  if (!auth.userId) throw new Error('backend AiaoRx user ID is required');
  if (isBackendServiceKey(auth.accessToken))
    throw new Error('service role cannot be used as a backend AiaoRx sync identity');
}

export function assertBackendAiaoRxAuth(auth: BackendAiaoRxAuth): void {
  assertBackendAiaoRxAuthShape(auth);
  if (!Number.isFinite(auth.expiresAt) || auth.expiresAt <= Date.now())
    throw new BackendAiaoRxAccessError('backend AiaoRx JWT is expired');
}

export class BackendAiaoRxAuthProvider {
  #current: BackendAiaoRxAuth;
  #refresh?: BackendAiaoRxAuthRefresh;

  constructor(initial: BackendAiaoRxAuth, refresh?: BackendAiaoRxAuthRefresh) {
    assertBackendAiaoRxAuthShape(initial);
    this.#current = structuredClone(initial);
    this.#refresh = refresh;
  }

  current(): BackendAiaoRxAuth {
    assertBackendAiaoRxAuth(this.#current);
    return structuredClone(this.#current);
  }

  set(auth: BackendAiaoRxAuth): void {
    assertBackendAiaoRxAuthShape(auth);
    this.#current = structuredClone(auth);
  }

  async valid(): Promise<BackendAiaoRxAuth> {
    if (this.#current.expiresAt > Date.now()) return this.current();
    if (!this.#refresh) throw new Error('backend AiaoRx JWT is expired');
    const refreshed = await this.#refresh();
    this.set(refreshed);
    return this.current();
  }
}
