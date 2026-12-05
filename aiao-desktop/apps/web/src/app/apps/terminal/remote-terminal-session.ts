import { signal } from '@angular/core';
import type {
  GatewayConnection,
  GatewayConnections,
  GatewayFrame,
  GatewayLoss
} from '../../services/gateway-connections';
import type { RemoteTarget } from '../../services/remote-targets';

export interface PtySize {
  readonly rows: number;
  readonly columns: number;
}

type Status =
  | GatewayLoss
  | 'idle'
  | 'connecting'
  | 'opening'
  | 'connected'
  | 'reconnecting'
  | 'closed'
  | 'newPairing'
  | 'disabled'
  | 'busy'
  | 'outputLost'
  | 'inputBlocked'
  | 'targetDenied';

const errors: Readonly<Record<string, Status>> = {
  disabled: 'disabled',
  shell_active: 'busy',
  unknown_shell: 'newPairing',
  output_lost: 'outputLost',
  input_backpressure: 'inputBlocked'
};

export class RemoteTerminalSession {
  private connection?: GatewayConnection;
  private requested = false;
  private sessionId?: string;
  private sequence = 0;
  private size: PtySize = { rows: 24, columns: 80 };
  private sentSize?: PtySize;
  readonly target = signal<RemoteTarget | null>(null);
  readonly status = signal<Status>('idle');
  readonly exitCode = signal<number | null>(null);

  constructor(
    private readonly gateways: GatewayConnections,
    private readonly write: (bytes: Uint8Array) => void
  ) {}

  async connect(target: RemoteTarget | undefined, code: string, size: PtySize): Promise<void> {
    this.close();
    this.target.set(null);
    this.exitCode.set(null);
    if (!target?.capabilities.includes('terminal')) return this.status.set('targetDenied');
    this.target.set(target);
    this.status.set('connecting');
    this.size = size;
    const connection = this.gateways.join(target.address, code, 'terminal', {
      receive: frame => this.receive(frame),
      lost: reason => this.lost(reason)
    });
    if (!connection) return this.stop(this.gateways.isPaired(target.address) || code ? 'busy' : 'rejected');
    this.connection = connection;
    await connection.opened;
  }

  reconnect(): void {
    if (this.status() !== 'disconnected' || !this.sessionId) return;
    this.status.set('reconnecting');
    if (!this.connection?.reconnect() && this.status() === 'reconnecting') this.status.set('disconnected');
  }

  resetPairing(): void {
    this.stop('idle');
  }

  resize(size: PtySize): void {
    this.size = size;
    if (!this.sessionId || this.status() !== 'connected') return;
    if (size.rows === this.sentSize?.rows && size.columns === this.sentSize.columns) return;
    if (this.connection?.send({ kind: 'shell_resize', sessionId: this.sessionId, ...size })) this.sentSize = size;
  }

  input(data: string): void {
    if (!this.sessionId || this.status() !== 'connected') return;
    for (const [chunk] of data.matchAll(/.{1,1024}/gsu)) {
      if (!this.connection?.send({ kind: 'shell_input', sessionId: this.sessionId, data: chunk })) {
        return this.stop('inputBlocked');
      }
    }
  }

  close(): void {
    if (this.requested) this.connection?.send({ kind: 'shell_close', sessionId: this.sessionId });
    this.connection?.close();
    this.connection = undefined;
    this.requested = false;
    this.sessionId = undefined;
    this.sequence = 0;
    this.sentSize = undefined;
  }

  private stop(status: Status): void {
    this.close();
    this.status.set(status);
  }

  private lost(reason: GatewayLoss): void {
    if (!this.sessionId) return this.stop(reason);
    if (reason === 'rejected') return this.stop('newPairing');
    if (reason === 'failed') return this.stop(reason);
    this.status.set('disconnected');
  }

  private ready(frame: GatewayFrame): void {
    if (frame['isolatedShell'] !== true) return this.stop('disabled');
    if (this.status() === 'reconnecting') {
      if (!this.connection?.send({ kind: 'shell_resume', sessionId: this.sessionId, sequence: this.sequence })) {
        this.stop('unreachable');
      }
      return;
    }
    if (this.status() !== 'connecting') return;
    this.status.set('opening');
    if (!this.connection?.send({ kind: 'shell_open', ...this.size })) return this.stop('unreachable');
    this.requested = true;
    this.sentSize = this.size;
  }

  private output(frame: GatewayFrame): void {
    const sequence = frame['sequence'];
    const data = frame['data'];
    if (typeof sequence === 'number' && sequence <= this.sequence) return;
    if (sequence !== this.sequence + 1 || typeof data !== 'string' || !data.length || data.length > 5464) {
      return this.stop('outputLost');
    }
    try {
      this.write(Uint8Array.from(atob(data), byte => byte.charCodeAt(0)));
      this.sequence = sequence;
    } catch {
      this.stop('outputLost');
    }
  }

  private receive(frame: GatewayFrame): void {
    const sessionId = frame['sessionId'];
    if (frame.kind === 'ready') return this.ready(frame);
    if (frame.kind === 'shell_started' && this.status() === 'opening' && typeof sessionId === 'string' && sessionId) {
      this.sessionId = sessionId;
      this.status.set('connected');
      this.resize(this.size);
      return;
    }
    if (frame.kind === 'shell_error' && (!this.sessionId || !sessionId || this.sessionId === sessionId)) {
      const reason = frame['reason'];
      if (!this.sessionId && reason === 'shell_active') this.requested = false;
      this.stop(typeof reason === 'string' && Object.hasOwn(errors, reason) ? errors[reason] : 'failed');
      return;
    }
    if (!this.sessionId || this.sessionId !== sessionId) return;
    if (frame.kind === 'shell_resumed' && this.status() === 'reconnecting') {
      this.sentSize = undefined;
      this.status.set('connected');
      this.resize(this.size);
    } else if (frame.kind === 'shell_output') this.output(frame);
    else if (frame.kind === 'shell_closed') {
      this.requested = false;
      const code = frame['exitCode'];
      this.exitCode.set(typeof code === 'number' ? code : null);
      this.stop('closed');
    }
  }
}
