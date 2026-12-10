import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  ErrorHandler,
  inject,
  Injector,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { Preferences } from '../../data/preferences';
import { extensionOf } from '../../disk/disk-kinds';
import { usePodcastsI18n } from '../../i18n/podcasts-catalog';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { FEATURED_EPISODE, PODCASTS, searchPodcasts, type PodcastEntry, type PodcastShow } from './podcast-catalog';
import { isPodcastRate, PodcastPlayback, podcastTime } from './podcast-playback';
import { PodcastPlayer } from './podcast-player';
import {
  isPodcastProgress,
  PODCAST_PROGRESS_KEY,
  PODCAST_RATE_KEY,
  rememberPodcastProgress,
  resumePosition
} from './podcast-progress';

const PAGES = [
  { id: 'home', label: 'podcasts.home', icon: 'g-desktop' },
  { id: 'browse', label: 'podcasts.browse', icon: 'g-grid' },
  { id: 'local', label: 'podcasts.local', icon: 'g-folder-g' }
] as const;

type Page = (typeof PAGES)[number]['id'];
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'm4a', 'ogg', 'webm'];

@Component({
  selector: 'app-podcasts',
  imports: [Icon, NgOptimizedImage, NgTemplateOutlet, PodcastPlayer, TrafficLights],
  templateUrl: './podcasts-app.html',
  styleUrl: './podcasts-app.scss'
})
export class PodcastsApp {
  private readonly win = inject(DesktopWindow);
  private readonly injector = inject(Injector);
  private readonly preferences = inject(Preferences);
  private readonly errors = inject(ErrorHandler);
  private readonly playerView = viewChild.required(PodcastPlayer);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  private readonly searchBox = viewChild.required<ElementRef<HTMLInputElement>>('searchBox');
  private readonly openButton = viewChild<ElementRef<HTMLButtonElement>>('openButton');

  protected readonly i18n = usePodcastsI18n();
  protected readonly shelfI18n = useShelfI18n();
  protected readonly player = new PodcastPlayback();
  protected readonly time = podcastTime;
  protected readonly pages = PAGES;
  protected readonly page = signal<Page>('home');
  protected readonly pageTitle = computed(() => `podcasts.${this.page()}`);
  protected readonly query = signal('');
  protected readonly show = signal<PodcastShow | null>(null);
  protected readonly results = computed(() => searchPodcasts(this.query()));
  protected readonly searching = computed(() => !!this.query().trim());
  protected readonly activePage = computed(() => (this.searching() ? null : this.page()));
  protected readonly featured = FEATURED_EPISODE;
  protected readonly shows = PODCASTS;
  protected readonly showEpisodes = computed(() => {
    const show = this.show();
    return show ? show.episodes.map(episode => ({ show, episode })) : [];
  });
  protected readonly sampleEpisodes = PODCASTS.map(show => ({ show, episode: show.episodes[0] }));
  protected readonly audioAccept = AUDIO_EXTENSIONS.map(ext => `.${ext}`).join(',');
  protected readonly invalidFile = signal(false);

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(computed(() => menus.standard(this.win.appId)));
    /* 收听进度与倍速记在系统偏好里（同 TV 的继续观看）：换集、收起播放器、窗口收起与关闭时记下，再打开同一集从那里接着播。 */
    this.player.rate.set(this.preferences.get(PODCAST_RATE_KEY, isPodcastRate) ?? 1);
    effect(() => {
      const rate = this.player.rate();
      untracked(() => this.saveRate(rate));
    });
    effect(() => {
      if (this.win.hidden() || this.win.minimized()) untracked(() => this.pauseAndSave());
    });
    inject(DestroyRef).onDestroy(() => {
      this.saveProgress();
      this.player.clear();
    });
  }

  protected navigate(page: Page): void {
    this.page.set(page);
    this.show.set(null);
    this.search('');
  }

  protected search(value: string): void {
    this.query.set(value);
    this.content().nativeElement.scrollTop = 0;
  }

  protected openShow(show: PodcastShow): void {
    this.navigate('browse');
    this.show.set(show);
    this.focusHeading();
  }

  protected closeShow(): void {
    this.navigate('browse');
    this.focusHeading();
  }

  protected play(entry: PodcastEntry, url: string): void {
    if (this.player.online()?.episode.id === entry.episode.id) return this.player.toggle();
    this.saveProgress();
    const { id, title } = entry.episode;
    const from = resumePosition(this.preferences.get(PODCAST_PROGRESS_KEY, isPodcastProgress), id);
    this.playerView().open({ title, url, local: false, entry }, true, from);
  }

  protected playLabel(entry: PodcastEntry): string {
    const action =
      this.player.running() && this.player.online()?.episode.id === entry.episode.id ?
        'podcasts.pause'
      : 'podcasts.play';
    return `${this.i18n.t(action)} ${entry.episode.title}`;
  }

  protected date(published: string): string {
    return this.i18n.formatDate(new Date(published), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    });
  }

  protected openLocal(input: HTMLInputElement): void {
    const file = input.files?.item(0);
    if (!file) return;
    input.value = '';
    const supported = AUDIO_EXTENSIONS.includes(extensionOf(file.name));
    this.invalidFile.set(!supported);
    if (!supported) return;
    this.saveProgress();
    this.playerView().open({ title: file.name, url: URL.createObjectURL(file), local: true }, false);
  }

  protected clearPlayer(): void {
    this.saveProgress();
    this.player.clear();
    const target = this.openButton()?.nativeElement ?? this.searchBox().nativeElement;
    target.focus();
  }

  private pauseAndSave(): void {
    this.player.pause();
    this.saveProgress();
  }

  private saveProgress(): void {
    const progress = this.player.progress();
    if (!progress) return;
    void this.preferences
      .update(PODCAST_PROGRESS_KEY, isPodcastProgress, entries => rememberPodcastProgress(entries, progress))
      .catch((error: unknown) => this.errors.handleError(error));
  }

  private saveRate(rate: number): void {
    if (rate === (this.preferences.get(PODCAST_RATE_KEY, isPodcastRate) ?? 1)) return;
    void this.preferences.set(PODCAST_RATE_KEY, rate).catch((error: unknown) => this.errors.handleError(error));
  }

  private focusHeading(): void {
    afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
  }
}
