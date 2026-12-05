import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { extensionOf } from '../../disk/disk-kinds';
import { usePodcastsI18n } from '../../i18n/podcasts-catalog';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { FEATURED_EPISODE, PODCASTS, searchPodcasts, type PodcastEntry, type PodcastShow } from './podcast-catalog';
import { PodcastPlayback, podcastTime } from './podcast-playback';
import { PodcastPlayer } from './podcast-player';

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
    effect(() => {
      if (this.win.hidden() || this.win.minimized()) untracked(() => this.player.pause());
    });
    inject(DestroyRef).onDestroy(() => this.player.clear());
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
    const { title } = entry.episode;
    this.playerView().open({ title, url, local: false, entry }, true);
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
    this.playerView().open({ title: file.name, url: URL.createObjectURL(file), local: true }, false);
  }

  protected clearPlayer(): void {
    this.player.clear();
    const target = this.openButton()?.nativeElement ?? this.searchBox().nativeElement;
    target.focus();
  }

  private focusHeading(): void {
    afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
  }
}
