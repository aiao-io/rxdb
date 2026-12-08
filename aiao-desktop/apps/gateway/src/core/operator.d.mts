import type { TlsOptions } from './tls-listener.mjs';

export interface Gateway {
  url: string;
  transcriptDirectory?: string;
  issue(): string;
  revoke(): void;
  close(): Promise<void>;
}

export function modelBase(value: string | undefined): string | undefined;
export function operatorGateway(
  origin: string,
  apiKey: string | undefined,
  options: {
    authToken?: string;
    baseUrl?: string;
    pairingCode?: string;
    historyRoot?: string;
    transcriptRoot?: string;
    codingRoot?: string;
    projectsRoot?: string;
    models?: readonly string[];
    efforts?: readonly string[];
    overlayRoot?: string;
    loopbackPort: number;
    tls?: TlsOptions;
  }
): Promise<Gateway>;
