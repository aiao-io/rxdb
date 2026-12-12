export interface TlsOptions {
  host: string;
  port: number;
  cert: string;
  key: string;
}

export function tlsListenerOptions(env: NodeJS.ProcessEnv): TlsOptions | undefined;
