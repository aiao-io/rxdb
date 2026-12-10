import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { combineLatest, map } from 'rxjs';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { DesktopAppServices } from '../../services/desktop-app-services';

import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { FileSystem, FsNode } from '../../services/file-system';
import { PopoverService } from '../../services/popover';
import { SystemState } from '../../services/system-state';
import { Toast } from '../../services/toast';
import { ContextMenuTrigger } from '../../shared/context-menu-trigger';
import { clamp, mmss } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { Slider } from '../../shared/slider';
import type { ContextMenuRequest } from '../../shared/touch-context-menu';
import { TrafficLights } from '../../shared/traffic-lights';
import { AlbumArt } from './album-art';
import { LocalMusicPlayback } from './local-music-playback';
import { EMPTY_LIBRARY, SongRow, buildLibrary, nextSong, songTabStop } from './music-model';
import { MusicAlbum, MusicPlaylist, MusicTrack } from './music.entities';
import { NowPlaying } from './now-playing';
import { Synth } from './synth';

interface SidebarGroup {
  /** 组标题的目录键。 */
  readonly key: string;
  /** 每一项：内部名（用于视图切换与测试钩子）、图标与可选的目录键；没有键的项目（歌单）按名字原样显示。 */
  readonly items: readonly (readonly [name: string, icon: string, label?: string])[];
}

/** 侧栏里固定的两组；第三组 Playlists 来自库里的歌单。 */
const SIDEBAR_FIXED: readonly SidebarGroup[] = [
  {
    key: 'apps.music.appleMusic',
    items: [
      ['Home', 'g-globe', 'apps.music.home'],
      ['New', 'g-star', 'apps.music.new'],
      ['Radio', 'g-airplay', 'apps.music.radio']
    ]
  },
  {
    key: 'apps.music.library',
    items: [
      ['Recently Added', 'g-clock-a', 'apps.music.recentlyAdded'],
      ['Artists', 'g-hand', 'apps.music.artists'],
      ['Albums', 'g-grid', 'apps.music.albums'],
      ['Songs', 'g-list', 'apps.music.songs'],
      ['Made for You', 'g-star', 'apps.music.madeForYou']
    ]
  }
];

/** 侧栏视图名的目录键；歌单名等不在清单里的原样返回。 */
const viewKey = (name: string): string => {
  for (const group of SIDEBAR_FIXED) {
    const item = group.items.find(([viewName]) => viewName === name);
    if (item?.[2]) return item[2];
  }
  return name;
};

type MusicBody = 'search' | 'songs' | 'artists' | 'albums';

/**
 * 音乐：浏览和搜索曲库，播放合成曲目与磁盘中的音频。
 * 专辑、歌曲与歌单存在本地库里；正在播的歌与播放位置只是运行时状态（见 {@link NowPlaying}）。
 */
@Component({
  selector: 'app-music',
  imports: [ContextMenuTrigger, AlbumArt, Icon, Slider, ResizableSidebar, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './music.html'
})
export class MusicApp {
  private readonly win = inject(DesktopWindow);
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);
  private readonly fs = inject(FileSystem);
  private readonly nowPlaying = inject(DesktopAppServices).get(NowPlaying);
  private readonly synth = new Synth();
  private readonly synthPlaying = signal(false);
  private readonly synthFailed = signal(false);
  private readonly fileAudio = viewChild<ElementRef<HTMLAudioElement>>('fileAudio');
  private readonly filePlayback = new LocalMusicPlayback(path => this.fs.read(path));
  /** 专辑与歌曲一起读：两边都到齐才发出，曲库里不会出现指向未读到专辑的歌。 */
  private readonly library = liveQuery(
    () =>
      combineLatest([
        MusicAlbum.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
        MusicTrack.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] })
      ]).pipe(map(([albums, tracks]) => buildLibrary(albums, tracks))),
    EMPTY_LIBRARY,
    MusicAlbum
  );
  private readonly playlists = liveQuery(
    () => MusicPlaylist.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    MusicPlaylist
  );
  /** 侧栏点选压入历史，前进后退才有意义。 */
  private readonly history = signal<readonly string[]>(['Recently Added']);
  /** 拖动进度条时只动标签，松手再重新起音，免得合成器每次指针移动都拆了重建。 */
  private readonly scrubPosition = signal<number | null>(null);
  private generation = 0;
  private starting = false;
  /** 这一轮已经播过的歌（随机播放据此不重复）；打开随机、或一轮播完重开时清空。 */
  private readonly played = new Set<number>();
  private readonly duration = computed(() =>
    this.filePlayback.name() ? this.filePlayback.duration() : (this.song()?.duration ?? 0)
  );
  private readonly position = computed(() =>
    this.filePlayback.name() ? this.filePlayback.position() : this.nowPlaying.pos()
  );
  private readonly displayedPosition = computed(() => this.scrubPosition() ?? this.position());

  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly albums = computed(() => this.library().albums);
  protected readonly artists = computed(() => this.library().artists);
  protected readonly songs = computed(() => this.library().songs);
  protected readonly sidebar = computed<readonly SidebarGroup[]>(() => [
    ...SIDEBAR_FIXED,
    { key: 'apps.music.playlists', items: this.playlists().map(playlist => [playlist.name, 'g-list'] as const) }
  ]);
  protected readonly cursor = signal(0);
  protected readonly query = signal('');
  protected readonly index = this.nowPlaying.index;
  protected readonly fileName = this.filePlayback.name;
  protected readonly playing = computed(() => (this.fileName() ? this.filePlayback.running() : this.synthPlaying()));
  protected readonly playbackError = computed(() => {
    if (this.fileName()) return this.filePlayback.failed() ? 'apps.music.filePlaybackFailed' : null;
    return this.synthFailed() ? 'apps.music.audioFailed' : null;
  });
  protected readonly shuffle = signal(false);
  protected readonly repeat = signal(false);
  protected readonly picked = signal<number | null>(null);
  protected readonly songStop = computed(() =>
    songTabStop(this.rows(), this.picked(), this.fileName() ? null : this.index())
  );
  protected readonly seekValue = signal(0);

  protected readonly view = computed(() => this.history()[this.cursor()]);
  protected readonly canGoBack = computed(() => this.cursor() > 0);
  protected readonly canGoForward = computed(() => this.cursor() < this.history().length - 1);
  /** 正在播的歌；曲库还没读到时没有。 */
  protected readonly song = computed<SongRow | undefined>(() => this.songs()[this.index()]);
  protected readonly elapsed = computed(() => mmss(this.displayedPosition()));
  protected readonly remaining = computed(() => `-${mmss(Math.max(0, this.duration() - this.displayedPosition()))}`);

  /** 输入的搜索词优先于侧栏，和在音乐里打字会跳到结果一样；歌单与 Songs 一样直接列出整个曲库。 */
  protected readonly body = computed<MusicBody>(() => {
    if (this.query()) return 'search';
    const view = this.view();
    if (view === 'Songs' || this.playlists().some(playlist => playlist.name === view)) return 'songs';
    return view === 'Artists' ? 'artists' : 'albums';
  });
  protected readonly rows = computed(() => {
    const query = this.query();
    const songs = this.songs();
    return query ? songs.filter(row => row.haystack.includes(query)) : songs;
  });
  protected readonly title = computed(() =>
    this.query() ? this.i18n.t('apps.music.searchTitle', { query: this.query() }) : this.i18n.t(viewKey(this.view()))
  );
  protected readonly count = computed(() => {
    const body = this.body();
    if (body === 'search') {
      const count = this.rows().length;
      return this.i18n.t(count === 1 ? 'apps.music.resultCountOne' : 'apps.music.resultCountMany', { count });
    }
    if (body === 'songs') {
      const total = this.songs().reduce((sum, song) => sum + song.duration, 0);
      return this.i18n.t('apps.music.songCount', { count: this.songs().length, time: mmss(total) });
    }
    return body === 'artists' ?
        this.i18n.t('apps.music.artistsCount', { count: this.artists().length })
      : this.i18n.t('apps.music.albumsCount', { count: this.albums().length });
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(
      computed(() =>
        menus.standard(
          'music',
          {
            [this.i18n.t('apps.music.controls')]: [
              { id: 'p', label: this.i18n.t('apps.music.play'), key: '␣', run: () => this.toggle() },
              {
                id: 'n',
                label: this.i18n.t('apps.music.next'),
                key: '⌘→',
                disabled: !!this.fileName(),
                run: () => this.skip(1)
              },
              {
                id: 'b',
                label: this.i18n.t('apps.music.previous'),
                key: '⌘←',
                disabled: !!this.fileName(),
                run: () => this.skip(-1)
              },
              '-',
              {
                id: 's',
                label: this.i18n.t('apps.music.shuffle'),
                key: '⌘S',
                checked: this.shuffle(),
                run: () => this.toggleShuffle()
              },
              {
                id: 'r',
                label: this.i18n.t('apps.music.repeat'),
                key: '⌘R',
                checked: this.repeat(),
                run: () => this.toggleRepeat()
              }
            ]
          },
          [
            this.i18n.t('shell.menu.sectionFile'),
            this.i18n.t('shell.menu.sectionEdit'),
            this.i18n.t('shell.menu.sectionView'),
            this.i18n.t('apps.music.controls'),
            this.i18n.t('shell.menu.sectionWindow'),
            this.i18n.t('shell.menu.sectionHelp')
          ]
        )
      )
    );
    this.win.restoreOptions.set({});
    this.win.beforeClose.subscribe(() => this.disposePlayback());

    effect(() => {
      const request = this.win.fileRequest();
      const media = this.fileAudio()?.nativeElement;
      if (request && media) untracked(() => this.playFile(media, request.node));
    });
    effect(() => this.synth.setLevel(this.system.volume(), this.system.muted()));
    /* 进度条的旋钮跟着播放位置走；拖动期间由指针说了算。 */
    effect(() => {
      const duration = this.duration();
      const fraction = duration ? this.position() / duration : 0;
      if (this.scrubPosition() === null) this.seekValue.set(fraction);
    });

    effect(() => {
      if (this.win.hidden() || this.win.minimized()) untracked(() => this.pausePlayback());
    });
    const onVisibility = () => {
      if (document.hidden) this.pausePlayback();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => this.advance(), 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      this.disposePlayback();
    });
  }

  protected open(name: string): void {
    this.history.update(history => [...history.slice(0, this.cursor() + 1), name]);
    this.cursor.set(this.history().length - 1);
    this.picked.set(null);
  }

  protected navigate(step: number): void {
    this.cursor.set(clamp(this.cursor() + step, 0, this.history().length - 1));
    this.picked.set(null);
  }

  protected find(text: string): void {
    this.query.set(text.trim().toLowerCase());
    this.picked.set(null);
  }

  protected toggle(): void {
    this.picked.set(null);
    if (this.fileName()) {
      void this.filePlayback.toggle();
      return;
    }
    if (!this.song()) return;
    if (this.synthPlaying() || this.starting) this.stopSynth();
    else void this.startSynth(this.nowPlaying.pos());
  }

  protected play(index: number, from = 0): void {
    this.filePlayback.clear();
    this.scrubPosition.set(null);
    this.index.set(clamp(index, 0, this.songs().length - 1));
    this.played.add(this.index());
    this.nowPlaying.pos.set(from);
    void this.startSynth(from);
    this.picked.set(null);
  }

  /**
   * 歌曲列表方向键：上下移动选中，Enter 播放选中的那一行；空格与菜单的 ␣ 一样播放/暂停
   * （行是 `option`，桌面的无修饰快捷键不会从它手里抢空格，这里自己接）。
   */
  protected rowKey(event: KeyboardEvent, index: number): void {
    const rows = this.rows();
    if (event.key === ' ') {
      event.preventDefault();
      this.toggle();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = this.picked();
      this.play(chosen ?? rows[index]?.index ?? 0);
      return;
    }
    const step =
      event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowUp' ? -1
      : 0;
    if (!step) return;
    event.preventDefault();
    const target = rows[index + step];
    if (!target) return;
    this.picked.set(target.index);
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLElement>(`[data-si="${target.index}"]`)
      ?.focus();
  }

  /** 歌曲行的右键菜单；Play Next 与歌单编辑在本地曲库里没有对应能力，先用占位提示。 */
  protected menu(event: ContextMenuRequest, row: SongRow): void {
    this.picked.set(row.index);
    this.popover.contextMenu(
      event,
      [
        { id: 'p', label: this.i18n.t('apps.music.play'), run: () => this.play(row.index) },
        {
          id: 'n',
          label: this.i18n.t('apps.music.playNext'),
          run: () => this.toast.show('apps.music.playNextUnavailable')
        },
        {
          id: 'a',
          label: this.i18n.t('apps.music.addToPlaylist'),
          submenu:
            this.playlists().length ?
              this.playlists().map(playlist => ({
                id: `pl-${playlist.name}`,
                label: playlist.name,
                run: () => this.toast.show('apps.music.playlistEditingUnavailable')
              }))
            : [{ id: 'none', label: this.i18n.t('apps.music.noPlaylists'), disabled: true }]
        }
      ],
      this.i18n.t('apps.music.songAria')
    );
  }

  protected playAlbum(album: number): void {
    const first = this.songs().findIndex(song => song.album === album);
    this.play(first < 0 ? 0 : first);
  }

  /** 下一首按随机开关挑（手动跳过总有下一首，到末尾回到开头）；上一首按曲库顺序。 */
  protected skip(step: number): void {
    if (this.fileName()) return;
    const count = this.songs().length;
    if (!count) return;
    if (step < 0) return this.play((this.index() + step + count) % count);
    const next = nextSong(this.index(), count, { shuffle: this.shuffle(), repeat: true }, this.played);
    if (next !== null) this.advanceTo(next);
  }

  protected toggleShuffle(): void {
    this.shuffle.update(on => !on);
    this.played.clear();
    this.played.add(this.index());
  }

  protected toggleRepeat(): void {
    this.repeat.update(on => !on);
  }

  protected scrub(fraction: number): void {
    this.scrubPosition.set(clamp(fraction, 0, 0.999) * this.duration());
  }

  /** 松手后从离落点最近的小节线接着播。 */
  protected seekTo(fraction: number): void {
    const at = clamp(fraction, 0, 0.999) * this.duration();
    this.scrubPosition.set(null);
    if (this.fileName()) return this.filePlayback.seek(at);
    this.nowPlaying.pos.set(at);
    if (this.synthPlaying() || this.starting) void this.startSynth(at);
  }

  private playFile(media: HTMLAudioElement, node: FsNode): void {
    this.stopSynth();
    this.scrubPosition.set(null);
    this.picked.set(null);
    void this.filePlayback.open(media, node);
    if (this.win.hidden() || this.win.minimized() || document.hidden) this.filePlayback.pause();
  }

  private pausePlayback(): void {
    this.scrubPosition.set(null);
    this.stopSynth();
    this.filePlayback.pause();
  }

  private disposePlayback(): void {
    this.stopSynth();
    this.filePlayback.clear();
  }

  /** 合成器按歌曲序号和所属专辑的次序推出音符。 */
  private async startSynth(from: number): Promise<void> {
    const song = this.song();
    if (!song) return;
    const generation = ++this.generation;
    this.starting = true;
    this.synthFailed.set(false);
    try {
      const ready = await this.synth.start(this.index(), song.album, from);
      if (generation !== this.generation) return;
      if (!ready) return this.failAudio();
      this.synthPlaying.set(true);
    } catch {
      if (generation === this.generation) this.failAudio();
    } finally {
      if (generation === this.generation) this.starting = false;
    }
  }

  private failAudio(): void {
    this.stopSynth();
    this.synthFailed.set(true);
  }

  private stopSynth(): void {
    this.generation++;
    this.starting = false;
    const at = this.synth.position();
    if (at !== null) this.nowPlaying.pos.set(at);
    this.synthPlaying.set(false);
    this.synth.dispose();
  }

  private advance(): void {
    if (!this.synthPlaying() || this.starting || this.scrubPosition() !== null) return;
    const at = this.synth.position();
    if (at === null) return this.failAudio();
    this.nowPlaying.pos.set(at);
    if (at < this.duration()) return;
    const order = { shuffle: this.shuffle(), repeat: this.repeat() };
    const next = nextSong(this.index(), this.songs().length, order, this.played);
    if (next === null) return this.finish();
    this.advanceTo(next);
  }

  /** 接着播 `next`；它这一轮已经播过，说明一轮播完了，从它开始新的一轮。 */
  private advanceTo(next: number): void {
    if (this.played.has(next)) this.played.clear();
    this.play(next);
  }

  /** 播到头了（重复关着）：停下，回到这首歌的开头，再按播放从头播。 */
  private finish(): void {
    this.stopSynth();
    this.nowPlaying.pos.set(0);
  }
}
