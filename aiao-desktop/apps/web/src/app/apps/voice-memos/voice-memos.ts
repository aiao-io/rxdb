import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { isNativeDesktop } from '../../data/desktop-runtime';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { HOME } from '../../disk/disk-path';
import { validateName } from '../../disk/file-operations';
import { type VOICE_EN, useVoiceI18n } from '../../i18n/voice-catalog';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { FileSystem } from '../../services/file-system';
import { mmss } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { TrafficLights } from '../../shared/traffic-lights';
import { type CaptureError, MAX_AUDIO_BYTES, VoiceCapture } from './voice-capture';
import { VoiceMemo } from './voice-memos.entities';

const ERROR_KEYS = {
  denied: 'voice.denied',
  unavailable: 'voice.unavailable',
  noInput: 'voice.noInput',
  deviceBusy: 'voice.deviceBusy',
  failed: 'voice.failed',
  empty: 'voice.empty',
  limit: 'voice.limit'
} as const satisfies Record<CaptureError, keyof typeof VOICE_EN>;
const fileKey = (name: string): string => `file:${name}`;
const MUSIC = [...HOME, 'Music'];
const TYPES: Readonly<Record<string, string>> = {
  webm: 'audio/webm',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  mp3: 'audio/mpeg'
};
const extension = (name: string): string => name.split('.').at(-1)?.toLowerCase() ?? '';

@Component({
  selector: 'app-voice-memos',
  imports: [Icon, ResizableSidebar, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './voice-memos.html',
  styleUrl: './voice-memos.scss'
})
export class VoiceMemosApp {
  private readonly win = inject(DesktopWindow);
  private readonly fs = inject(FileSystem);
  private readonly selected = signal('');
  private readonly samples = liveQuery(
    () => VoiceMemo.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    VoiceMemo
  );
  private readonly files = computed(() =>
    (this.fs.nodeAt(MUSIC)?.children ?? [])
      .filter(node => node.kind === 'file' && !node.hidden && Object.hasOwn(TYPES, extension(node.name)))
      .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
  );
  protected readonly currentFile = computed(() => this.files().find(node => fileKey(node.name) === this.selected()), {
    equal: (a, b) =>
      a?.id === b?.id &&
      a?.name === b?.name &&
      a?.contentId === b?.contentId &&
      a?.bytes === b?.bytes &&
      a?.date?.getTime() === b?.date?.getTime()
  });
  protected readonly currentSample = computed(() => this.samples().find(n => `sample:${n.id}` === this.selected()));
  protected readonly i18n = useVoiceI18n();
  protected readonly capture = new VoiceCapture();
  protected readonly captureMessage = computed(() => {
    const code = this.capture.error();
    if (!code) return '';
    const native = isNativeDesktop(window.location.href);
    if (native && code === 'denied') return this.i18n.t('voice.nativeDenied');
    if (native && code === 'unavailable') return this.i18n.t('voice.nativeUnavailable');
    return this.i18n.t(ERROR_KEYS[code]);
  });
  protected readonly formatDate = computed(() => new Intl.DateTimeFormat(this.i18n.locale(), { dateStyle: 'medium' }));
  protected readonly clock = mmss;
  protected readonly query = signal('');
  protected readonly title = signal('');
  protected readonly saving = signal(false);
  protected readonly notice = signal('');
  protected readonly playback = signal('');
  protected readonly playError = signal(false);
  protected readonly active = this.selected.asReadonly();
  protected readonly entries = computed(() => {
    const needle = this.query().trim().toLocaleLowerCase();
    const date = this.formatDate();
    const files = this.files().map(n => ({
      key: fileKey(n.name),
      title: n.name,
      detail: n.date ? date.format(n.date) : '',
      tail: n.size ?? ''
    }));
    const samples = this.samples().map(n => ({
      key: `sample:${n.id}`,
      title: n.title,
      detail: this.i18n.t('voice.sample'),
      tail: mmss(n.duration)
    }));
    return [...files, ...samples].filter(n => n.title.toLocaleLowerCase().includes(needle));
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(computed(() => menus.standard('voice')));
    effect(onCleanup => {
      const draft = this.capture.draft();
      const file = this.currentFile();
      let active = true;
      let url = '';
      this.playback.set('');
      this.playError.set(false);
      onCleanup(() => {
        active = false;
        if (url) URL.revokeObjectURL(url);
      });
      if (draft) {
        url = URL.createObjectURL(draft);
        this.playback.set(url);
        return;
      }
      if (!file?.path) return;
      if ((file.bytes ?? 0) > MAX_AUDIO_BYTES) {
        this.playError.set(true);
        return;
      }
      void this.fs.read(file.path).then(
        bytes => {
          if (!active) return;
          url = URL.createObjectURL(new Blob([bytes.slice()], { type: TYPES[extension(file.name)] }));
          this.playback.set(url);
        },
        () => {
          if (active) this.playError.set(true);
        }
      );
    });
    effect(() => this.win.hasUnsavedChanges.set(this.dirty()));
    this.win.confirmClose = async () => {
      if (!this.dirty()) return true;
      this.capture.stop();
      this.notice.set(this.i18n.t('voice.closeFirst'));
      return false;
    };
    const interrupt = () => {
      if (this.capture.stage() === 'requesting') this.capture.discard();
      else this.capture.stop();
    };
    effect(() => {
      if (this.win.hidden() || this.win.minimized()) untracked(interrupt);
    });
    const onHidden = () => {
      if (document.hidden) interrupt();
    };
    const unload = (event: BeforeUnloadEvent) => {
      if (this.dirty()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('beforeunload', unload);
    this.win.beforeClose.subscribe(() => this.capture.discard());
    inject(DestroyRef).onDestroy(() => {
      this.capture.discard();
      this.win.confirmClose = null;
      this.win.hasUnsavedChanges.set(false);
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('beforeunload', unload);
    });
  }

  protected pick(key: string): void {
    this.selected.set(key);
  }
  protected record(): void {
    this.pick('');
    this.notice.set('');
    this.title.set(this.i18n.t('voice.defaultName') + ' ' + new Date().toISOString().replaceAll(':', '-').slice(0, 19));
    void this.capture.start();
  }
  protected discard(): void {
    this.capture.discard();
    this.notice.set('');
  }
  protected async save(): Promise<void> {
    const draft = this.capture.draft();
    if (!draft || this.saving()) return;
    let name: string;
    try {
      name = validateName(this.title().trim());
    } catch {
      this.notice.set(this.i18n.t('voice.badName'));
      return;
    }
    if (name.startsWith('.')) {
      this.notice.set(this.i18n.t('voice.badName'));
      return;
    }
    const suffix = Object.keys(TYPES).find(key => TYPES[key] === draft.type.split(';')[0]);
    if (!suffix) {
      this.notice.set(this.i18n.t('voice.failed'));
      return;
    }
    this.saving.set(true);
    try {
      const [path] = await this.fs.importFiles(MUSIC, [
        { name: `${name}.${suffix}`, data: new Uint8Array(await draft.arrayBuffer()) }
      ]);
      this.discard();
      this.query.set('');
      this.pick(fileKey(path[path.length - 1]));
    } catch (error) {
      this.notice.set(localWriteFailureMessage(error, key => this.i18n.t(key)));
    } finally {
      this.saving.set(false);
    }
  }
  protected onPlayerKey(player: HTMLAudioElement, event: KeyboardEvent): void {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (event.repeat) return;
    if (!player.paused) return player.pause();
    const src = player.src;
    void player.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (player.isConnected && player.src === src) this.playError.set(true);
    });
  }
  protected seek(player: HTMLAudioElement, delta: number): void {
    if (!player.seekable.length) return;
    player.currentTime = Math.max(
      player.seekable.start(0),
      Math.min(player.seekable.end(player.seekable.length - 1), player.currentTime + delta)
    );
  }
  private dirty(): boolean {
    return !['idle', 'requesting'].includes(this.capture.stage());
  }
}
