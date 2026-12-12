import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { type VivariProcess } from '@vivari/core';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import { useRemoteTerminalI18n } from '../../i18n/remote-terminal-catalog';
import { DesktopAppServices } from '../../services/desktop-app-services';
import { GatewayConnections } from '../../services/gateway-connections';
import { RemoteTargets } from '../../services/remote-targets';

import { OPEN_OSC } from '../../vm/coreutils';
import { VirtualMachine } from '../../vm/virtual-machine';
import { installRemoteCursorReport } from './remote-terminal-cursor';
import { RemoteTerminalSession, type PtySize } from './remote-terminal-session';

const describe = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** xterm 的本地后端是 Vivari，远程后端是已配对网关的隔离 PTY。 */
@Component({
  selector: 'app-terminal-tab',
  host: { style: 'display: contents' },
  templateUrl: './terminal-tab.html',
  styleUrl: './terminal-tab.scss'
})
export class TerminalTab implements OnDestroy {
  private readonly appServices = inject(DesktopAppServices);
  private readonly registry = inject(RemoteTargets);
  private readonly gateways = inject(GatewayConnections);
  private readonly destroyRef = inject(DestroyRef);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly fitAddon = new FitAddon();
  private readonly localShellAvailable = globalThis.crossOriginIsolated && typeof SharedArrayBuffer === 'function';

  private readonly terminal = new Terminal({
    convertEol: true,
    cursorBlink: true,
    fontFamily: "'SF Mono', ui-monospace, 'JetBrains Mono', Menlo, Monaco, Consolas, monospace",
    fontSize: 12.5,
    scrollback: 5_000,
    theme: {
      background: '#1b1b1d',
      foreground: '#e6e6e6',
      cursor: '#ffffff',
      selectionBackground: 'rgba(120, 170, 255, 0.35)'
    }
  });
  private process: VivariProcess | null = null;
  private writer: WritableStreamDefaultWriter<string> | null = null;
  private pendingInput = '';
  private inputQueue = Promise.resolve();
  private disposed = false;
  private acquired = false;
  protected readonly i18n = useI18n();
  protected readonly remoteI18n = useRemoteTerminalI18n();

  protected readonly session = new RemoteTerminalSession(this.gateways, bytes => this.terminal.write(bytes));
  protected readonly targets = computed(() =>
    this.registry.entries().filter(item => item.capabilities.includes('terminal'))
  );
  protected readonly selectedTarget = signal('');
  protected readonly target = computed(() => this.targets().find(item => item.id === this.selectedTarget()));
  protected readonly existingPairing = computed(() => {
    const target = this.target();
    return !!target && this.gateways.isPaired(target.address);
  });
  protected readonly remoteStatusText = computed(() =>
    this.remoteI18n.t(`apps.terminal.remoteStatus.${this.session.status()}`)
  );
  protected readonly showPairing = computed(
    () => !['connecting', 'opening', 'connected', 'reconnecting', 'disconnected'].includes(this.session.status())
  );

  readonly active = input(false);
  readonly remote = input(false);
  readonly canRender = computed(() => this.remote() || this.localShellAvailable);
  readonly cwd = input.required<string>();
  readonly focusOnMount = input.required<boolean>();
  /** 字号（CSS 像素），由 Shell 菜单的 ⌘+/⌘- 调整。 */
  readonly fontSize = input(12.5);

  constructor() {
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.onData(data => this.queueInput(data));
    this.terminal.onResize(size => {
      if (this.remote()) this.session.resize(this.ptySize());
      else this.process?.resize(size);
    });
    afterNextRender(() => this.mount());
    let firstActivation = true;
    afterRenderEffect(() => {
      if (!this.active() || !this.canRender()) return;
      this.fit();
      if (this.remote()) {
        if (this.session.status() === 'connected') this.terminal.focus();
        return;
      }
      if (!firstActivation || this.focusOnMount()) this.terminal.focus();
      firstActivation = false;
    });
    /* 字号变化时改 xterm 配置并重新排版，终端打开前只记配置。 */
    afterRenderEffect(() => {
      const size = this.fontSize();
      if (this.terminal.options.fontSize === size) return;
      this.terminal.options.fontSize = size;
      if (this.terminal.element && this.active()) this.fitAddon.fit();
    });
  }

  fit(): void {
    if (!this.disposed && this.active()) this.fitAddon.fit();
  }

  run(command: string): void {
    this.queueInput(`${command}\r`);
    this.terminal.focus();
  }

  /** 清掉滚动缓冲，不向 shell 写入任何命令。 */
  clearScrollback(): void {
    this.terminal.clear();
    this.terminal.focus();
  }

  /** 当前选中的文本；没有选中是空串。 */
  selection(): string {
    return this.terminal.getSelection();
  }

  /** 把文本喂给终端，等同粘贴。 */
  pasteText(text: string): void {
    this.terminal.paste(text);
    this.terminal.focus();
  }

  ngOnDestroy(): void {
    this.disposed = true;
    this.session.close();
    this.process?.kill();
    this.process = null;
    this.writer?.releaseLock();
    this.writer = null;
    this.fitAddon.dispose();
    this.terminal.dispose();
    if (this.acquired) this.virtualMachine().release();
  }

  protected connectRemote(code: HTMLInputElement): void {
    const value = code.value;
    code.value = '';
    this.terminal.reset();
    this.fit();
    void this.session.connect(this.target(), value, this.ptySize());
  }

  private virtualMachine(): VirtualMachine {
    return this.appServices.get(VirtualMachine);
  }

  private mount(): void {
    if (!this.canRender()) return;
    const panel = this.panel().nativeElement;
    if (this.remote()) {
      this.terminal.options.convertEol = false;
      installRemoteCursorReport(this.terminal, data => this.session.input(data));
      const observer = new ResizeObserver(() => this.fit());
      observer.observe(panel);
      // 只通知当前终端面板渲染完成，不暴露缓冲区或远程会话。
      const rendered = this.terminal.onRender(() => panel.dispatchEvent(new Event('aiao-terminal-rendered')));
      this.destroyRef.onDestroy(() => {
        rendered.dispose();
        observer.disconnect();
      });
    } else {
      this.terminal.parser.registerOscHandler(OPEN_OSC, async data => {
        await this.virtualMachine().open(data);
        return true;
      });
    }
    this.terminal.open(panel);
    if (!this.remote()) void this.start();
  }

  private ptySize(): PtySize {
    return {
      rows: Math.min(1000, Math.max(2, this.terminal.rows)),
      columns: Math.min(1000, Math.max(2, this.terminal.cols))
    };
  }

  private async start(): Promise<void> {
    this.terminal.writeln(`\x1b[2m${this.i18n.t('apps.terminal.startingShell')}\x1b[0m`);
    this.acquired = true;
    try {
      const runtime = await this.virtualMachine().acquire();
      if (this.disposed) return;
      this.fit();
      const process = await runtime.spawn('sh', [], {
        cwd: this.cwd(),
        env: this.virtualMachine().shellEnv,
        terminal: { cols: Math.max(2, this.terminal.cols), rows: Math.max(2, this.terminal.rows) }
      });
      if (this.disposed) {
        process.kill();
        return;
      }
      this.attach(process);
    } catch (error) {
      if (!this.disposed)
        this.terminal.writeln(
          `\r\n\x1b[31m${this.i18n.t('error.terminal.startFailed', { reason: describe(error) })}\x1b[0m`
        );
    }
  }

  private attach(process: VivariProcess): void {
    this.process = process;
    this.writer = process.input.getWriter();
    const pending = this.pendingInput;
    this.pendingInput = '';
    if (pending) this.queueInput(pending);
    void this.consumeOutput(process);
    void process.exit.then(code => {
      if (this.disposed) return;
      this.writer?.releaseLock();
      this.writer = null;
      this.process = null;
      this.terminal.writeln(`\r\n\x1b[2m${this.i18n.t('apps.terminal.processExited', { code: String(code) })}\x1b[0m`);
    });
  }

  private async consumeOutput(process: VivariProcess): Promise<void> {
    try {
      for await (const chunk of process.output) {
        if (this.disposed) return;
        this.terminal.write(chunk);
        this.virtualMachine().noteActivity();
      }
    } catch (error) {
      if (!this.disposed)
        this.terminal.writeln(
          `\r\n\x1b[31m${this.i18n.t('error.terminal.outputFailed', { reason: describe(error) })}\x1b[0m`
        );
    }
  }

  /** 进程就绪前的输入先攒着，连上后按顺序补发。 */
  private queueInput(data: string): void {
    if (this.disposed) return;
    if (this.remote()) return this.session.input(data);
    this.inputQueue = this.inputQueue.then(async () => {
      if (!this.writer) {
        this.pendingInput += data;
        return;
      }
      try {
        await this.writer.write(data);
      } catch {
        this.pendingInput += data;
      }
    });
  }
}
