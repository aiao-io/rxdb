import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  inject,
  Injector,
  signal,
  viewChild
} from '@angular/core';
import { Preferences } from '../../../data/preferences';
import { useShelfI18n } from '../../../i18n/shelf-catalog';
import { DesktopMenus } from '../../../services/desktop-menus';
import { DesktopWindow } from '../../../services/desktop-window';
import { Icon } from '../../../shared/icon';
import { TrafficLights } from '../../../shared/traffic-lights';
import { TV_FILMS, TV_LIVE, type TvChannel, type TvFilm, type TvLocalFile, type TvSelection } from './tv-channels';
import { TvLibrary } from './tv-library';
import { isTvProgress, rememberTvProgress, TV_PROGRESS_KEY, type TvProgress } from './tv-progress';
import { TvStreams } from './tv-streams';

const TV_PAGES = [
  { id: 'home', title: 'tv.home', icon: 'g-grid' },
  { id: 'live', title: 'tv.live', icon: 'g-display' },
  { id: 'library', title: 'tv.library', icon: 'g-folder-g' }
] as const;

type TvPage = (typeof TV_PAGES)[number]['id'];
type FilmCard = { film: TvFilm; progress?: TvProgress };

@Component({
  selector: 'app-tv',
  imports: [NgOptimizedImage, NgTemplateOutlet, Icon, TrafficLights, TvLibrary, TvStreams],
  templateUrl: './tv-app.html',
  styleUrl: './tv-app.scss'
})
export class TvApp {
  private readonly preferences = inject(Preferences);
  private readonly errors = inject(ErrorHandler);
  private readonly injector = inject(Injector);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private trigger: HTMLButtonElement | undefined;
  private lastProgress: TvProgress | undefined;

  protected readonly i18n = useShelfI18n();
  protected readonly pages = TV_PAGES;
  protected readonly page = signal<TvPage>('home');
  protected readonly query = signal('');
  protected readonly term = computed(() => this.query().trim().toLocaleLowerCase());
  protected readonly featuredIndex = signal(0);
  protected readonly films = TV_FILMS;
  protected readonly featured = computed(() => TV_FILMS[this.featuredIndex()]);
  protected readonly visibleLive = computed(() => TV_LIVE.filter(channel => this.matches(channel.name)));
  protected readonly filmCards = computed<FilmCard[]>(() =>
    TV_FILMS.filter(film => this.matches(`${film.name} ${this.i18n.t(film.genre)} ${film.year}`)).map(film => ({
      film
    }))
  );
  protected readonly filmRows = computed(() => {
    const progress = this.preferences.get(TV_PROGRESS_KEY, isTvProgress) ?? [];
    const resume: FilmCard[] = progress.flatMap(entry => {
      const film = TV_FILMS.find(item => item.id === entry.id);
      return film && !this.term() ? [{ film, progress: entry }] : [];
    });
    return [
      { key: 'tv.continue', cards: resume },
      { key: 'tv.films', cards: this.filmCards() }
    ] as const;
  });
  protected readonly selection = signal<TvSelection | null>(null);

  constructor() {
    const win = inject(DesktopWindow);
    const menus = inject(DesktopMenus);
    win.setMenus(computed(() => menus.standard(win.appId)));
    inject(DestroyRef).onDestroy(() => this.saveProgress());
  }

  protected navigate(page: TvPage): void {
    this.page.set(page);
    this.search('');
  }

  protected search(query: string): void {
    this.query.set(query);
    this.content().nativeElement.scrollTop = 0;
  }

  protected moveFeatured(direction: number): void {
    this.featuredIndex.update(current => (current + direction + TV_FILMS.length) % TV_FILMS.length);
  }

  protected play(channel: TvChannel, trigger: HTMLButtonElement, position = 0): void {
    this.trigger = trigger;
    this.selection.set({ kind: 'stream', channel, position });
  }

  protected playFile(file: TvLocalFile, trigger: HTMLButtonElement): void {
    this.trigger = trigger;
    this.selection.set({ kind: 'file', file });
  }

  protected record(progress: TvProgress): void {
    this.lastProgress = progress;
  }

  protected closePlayer(): void {
    this.saveProgress();
    this.selection.set(null);
    const trigger = this.trigger;
    afterNextRender(() => trigger?.focus(), { injector: this.injector });
  }

  private matches(text: string): boolean {
    return text.toLocaleLowerCase().includes(this.term());
  }

  private saveProgress(): void {
    const progress = this.lastProgress;
    this.lastProgress = undefined;
    if (!progress) return;
    void this.preferences
      .update(TV_PROGRESS_KEY, isTvProgress, entries => rememberTvProgress(entries, progress))
      .catch(error => this.errors.handleError(error));
  }
}
