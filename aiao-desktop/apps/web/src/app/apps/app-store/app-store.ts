import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';

import { ApplicationRegistry } from '../../services/application-registry';
import { appDisplayName } from '../../services/desktop-app-name';
import { WindowManager } from '../../services/window-manager';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { AppStoreDetail } from './app-store-detail';
import { useAppStoreI18n } from './app-store-i18n';
import type { StoreAppId } from './app-store-listings';
import { filterCatalog, installedStoreApps } from './app-store-model';
import { STORE_CATEGORIES, STORE_SECTIONS, type StoreSection } from './app-store-sections';

@Component({
  selector: 'app-app-store',
  imports: [AppStoreDetail, Icon, NgOptimizedImage, TrafficLights],
  host: { '(keydown.escape)': 'back($event)' },
  templateUrl: './app-store.html',
  styleUrls: ['./app-store.scss', './app-store-browse.scss']
})
export class AppStore {
  private readonly registry = inject(ApplicationRegistry);
  private readonly windows = inject(WindowManager);
  private readonly injector = inject(Injector);
  private readonly backButton = viewChild<ElementRef<HTMLButtonElement>>('backButton');
  private readonly toolbar = viewChild.required<ElementRef<HTMLElement>>('toolbar');
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly browseHeading = viewChild<ElementRef<HTMLHeadingElement>>('browseHeading');
  private readonly detailView = viewChild(AppStoreDetail);
  private readonly selected = signal<StoreAppId | null>(null);
  private readonly listings = computed(() =>
    installedStoreApps(this.registry.apps()).map(listing => ({
      ...listing,
      name: appDisplayName(this.i18n, listing.app),
      summary: this.i18n.t(`apps.appstore.listing.${listing.id}.summary`)
    }))
  );
  private browseScrollTop = 0;

  protected readonly i18n = useAppStoreI18n();
  protected readonly sections = STORE_SECTIONS;
  protected readonly categories = STORE_CATEGORIES;
  protected readonly section = signal<StoreSection>('discover');
  protected readonly query = signal('');
  protected readonly showToolbarTitle = signal(false);
  protected readonly searching = computed(() => !!this.query().trim());
  protected readonly title = computed(() =>
    this.i18n.t(this.searching() ? 'apps.appstore.searchResults' : `apps.appstore.section.${this.section()}`)
  );
  protected readonly detail = computed(() => this.listings().find(listing => listing.id === this.selected()));
  protected readonly visible = computed(() => {
    const listings = this.listings();
    if (this.searching()) return filterCatalog(listings, app => `${app.name} ${app.summary}`, this.query());
    const section = this.section();
    return section === 'discover' ? listings : listings.filter(app => app.category === section);
  });

  constructor() {
    afterRenderEffect({ read: cleanup => this.observeToolbarTitle(cleanup) });
  }

  protected select(section: StoreSection): void {
    this.section.set(section);
    this.search('');
  }

  protected selectFromContent(section: StoreSection, navigation: HTMLElement): void {
    this.select(section);
    navigation.querySelector<HTMLButtonElement>(`[data-store-section="${section}"]`)?.focus();
  }

  protected search(query: string): void {
    this.selected.set(null);
    this.query.set(query);
    this.content().nativeElement.scrollTop = 0;
  }

  protected showDetails(id: StoreAppId): void {
    const content = this.content().nativeElement;
    this.browseScrollTop = content.scrollTop;
    this.selected.set(id);
    content.scrollTop = 0;
    afterNextRender({ write: () => this.backButton()?.nativeElement.focus() }, { injector: this.injector });
  }

  protected back(event?: Event): void {
    const id = this.selected();
    if (!id) return;
    event?.stopPropagation();
    this.selected.set(null);
    afterNextRender(
      {
        write: () => {
          const content = this.content().nativeElement;
          content.scrollTop = this.browseScrollTop;
          content.querySelector<HTMLButtonElement>(`[data-store-app="${id}"] button`)?.focus({ preventScroll: true });
        }
      },
      { injector: this.injector }
    );
  }

  protected open(id: StoreAppId): void {
    this.windows.open(id);
  }

  private observeToolbarTitle(onCleanup: (cleanup: () => void) => void): void {
    const heading = this.browseHeading() ?? this.detailView()?.heading();
    this.showToolbarTitle.set(false);
    if (!heading) return;
    const root = this.content().nativeElement;
    const toolbarHeight = this.toolbar().nativeElement.offsetHeight;
    const observer = new IntersectionObserver(
      ([entry]) =>
        this.showToolbarTitle.set(
          !!entry?.rootBounds && !entry.isIntersecting && entry.boundingClientRect.bottom <= entry.rootBounds.top
        ),
      { root, rootMargin: `-${toolbarHeight}px 0px 0px` }
    );
    observer.observe(heading.nativeElement);
    onCleanup(() => observer.disconnect());
  }
}
