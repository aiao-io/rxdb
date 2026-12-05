import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { combineLatest, map } from 'rxjs';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { DesktopAppServices } from '../../services/desktop-app-services';

import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { PopoverService } from '../../services/popover';
import { SystemState } from '../../services/system-state';
import { Toast } from '../../services/toast';
import { clamp, mmss } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { Slider } from '../../shared/slider';
import { TrafficLights } from '../../shared/traffic-lights';
import { AlbumArt } from './album-art';
import { EMPTY_LIBRARY, SongRow, buildLibrary } from './music-model';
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
 * 音乐：侧栏浏览、搜索，以及真的会响的播放器（Web Audio 合成）。
 * 专辑、歌曲与歌单存在本地库里；正在播的歌与播放位置只是运行时状态（见 {@link NowPlaying}）。
 */
@Component({
  selector: 'app-music',
  imports: [AlbumArt, Icon, Slider, ResizableSidebar, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './music.html'
})
export class MusicApp {
  private readonly win = inject(DesktopWindow);
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);
  private readonly nowPlaying = inject(DesktopAppServices).get(NowPlaying);
  private readonly synth = new Synth();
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
  private scrubbing = false;
  private generation = 0;
  private starting = false;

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
  protected readonly pos = this.nowPlaying.pos;
  protected readonly audioFailed = signal(false);
  protected readonly playing = signal(false);
  protected readonly shuffle = signal(false);
  protected readonly repeat = signal(false);
  protected readonly picked = signal<number | null>(null);
  protected readonly seekValue = signal(0);

  protected readonly view = computed(() => this.history()[this.cursor()]);
  protected readonly canGoBack = computed(() => this.cursor() > 0);
  protected readonly canGoForward = computed(() => this.cursor() < this.history().length - 1);
  /** 正在播的歌；曲库还没读到时没有。 */
  protected readonly song = computed<SongRow | undefined>(() => this.songs()[this.index()]);
  protected readonly duration = computed(() => this.song()?.duration ?? 0);
  protected readonly elapsed = computed(() => mmss(this.pos()));
  protected readonly remaining = computed(() => `-${mmss(Math.max(0, this.duration() - this.pos()))}`);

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
              { id: 'n', label: this.i18n.t('apps.music.next'), key: '⌘→', run: () => this.skip(1) },
              { id: 'b', label: this.i18n.t('apps.music.previous'), key: '⌘←', run: () => this.skip(-1) },
              '-',
              {
                id: 's',
                label: this.i18n.t('apps.music.shuffle'),
                key: '⌘S',
                checked: this.shuffle(),
                run: () => this.shuffle.update(on => !on)
              },
              {
                id: 'r',
                label: this.i18n.t('apps.music.repeat'),
                key: '⌘R',
                checked: this.repeat(),
                run: () => this.repeat.update(on => !on)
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
    this.win.beforeClose.subscribe(() => this.stopAll());

    effect(() => this.synth.setLevel(this.system.volume(), this.system.muted()));
    /* 进度条的旋钮跟着播放位置走；拖动期间由指针说了算。 */
    effect(() => {
      const duration = this.duration();
      const fraction = duration ? this.pos() / duration : 0;
      untracked(() => {
        if (!this.scrubbing) this.seekValue.set(fraction);
      });
    });

    effect(() => {
      if (this.win.hidden() || this.win.minimized()) untracked(() => this.stopAll());
    });
    const onVisibility = () => {
      if (document.hidden) this.stopAll();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => this.advance(), 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      this.stopAll();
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
    if (!this.song()) return;
    if (this.playing() || this.starting) this.stopAll();
    else void this.startSynth(this.pos());
    this.picked.set(null);
  }

  protected play(index: number, from = 0): void {
    this.index.set(clamp(index, 0, this.songs().length - 1));
    this.pos.set(from);
    void this.startSynth(from);
    this.picked.set(null);
  }

  /** 歌曲列表方向键：上下移动选中，Enter 播放选中的那一行。 */
  protected rowKey(event: KeyboardEvent, index: number): void {
    const rows = this.rows();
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
  protected menu(event: MouseEvent, row: SongRow): void {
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

  protected skip(step: number): void {
    const count = this.songs().length;
    if (count) this.play((this.index() + step + count) % count);
  }

  protected scrub(fraction: number): void {
    this.scrubbing = true;
    this.pos.set(clamp(fraction, 0, 0.999) * this.duration());
  }

  /** 松手后从离落点最近的小节线接着播。 */
  protected seekTo(fraction: number): void {
    const at = clamp(fraction, 0, 0.999) * this.duration();
    this.scrubbing = false;
    this.pos.set(at);
    if (this.playing() || this.starting) void this.startSynth(at);
  }

  /** 合成器按歌曲序号和所属专辑的次序推出音符。 */
  private async startSynth(from: number): Promise<void> {
    const song = this.song();
    if (!song) return;
    const generation = ++this.generation;
    this.starting = true;
    this.audioFailed.set(false);
    try {
      const ready = await this.synth.start(this.index(), song.album, from);
      if (generation !== this.generation) return;
      if (!ready) return this.failAudio();
      this.playing.set(true);
    } catch {
      if (generation === this.generation) this.failAudio();
    } finally {
      if (generation === this.generation) this.starting = false;
    }
  }

  private failAudio(): void {
    this.stopAll();
    this.audioFailed.set(true);
  }

  private stopAll(): void {
    this.generation++;
    this.starting = false;
    const at = this.synth.position();
    if (at !== null) this.pos.set(at);
    this.playing.set(false);
    this.synth.dispose();
  }

  private advance(): void {
    if (!this.playing() || this.starting || this.scrubbing) return;
    const at = this.synth.position();
    if (at === null) return this.failAudio();
    this.pos.set(at);
    if (this.pos() >= this.duration()) this.skip(1);
  }
}
