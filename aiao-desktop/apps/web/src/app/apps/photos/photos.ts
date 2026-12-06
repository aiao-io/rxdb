import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild
} from '@angular/core';

import { localWriteFailureMessage } from '../../data/local-write-error';
import { usePhotosI18n } from '../../i18n/photos-catalog';
import { ContentActions } from '../../services/content-actions';
import { DesktopAppServices } from '../../services/desktop-app-services';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import type { MenuEntry } from '../../services/menu';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { ContextMenuTrigger } from '../../shared/context-menu-trigger';
import { fileTransfer } from '../../shared/file-drop';
import { FocusTrap } from '../../shared/focus-trap';
import { MONS } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import type { ContextMenuRequest } from '../../shared/touch-context-menu';
import { TrafficLights } from '../../shared/traffic-lights';
import { MailComposer } from '../mail/mail-composer';
import { searchCommons } from './commons-search';
import { localPhotoId, PHOTO_FILE_TYPES, readLocalPhoto } from './local-photo';
import { IMPORTED_ALBUM, ImportedPhoto, PhotoLibrary } from './photo-library';
import { PhotoSrc } from './photo-loader';
import { longDate, photoDate, thumbAt, zoomStep } from './photos-data';
import { PhotoAsset } from './photos.entities';

type PhotoGroup = 'Years' | 'Months' | 'Days' | 'All';

/** 废纸篓视图的名字。 */
const RECENTLY_DELETED = 'Recently Deleted';

/** 网上搜图的状态：搜索中、出错或有结果。 */
interface WebState {
  readonly q: string;
  readonly loading?: boolean;
  readonly items: readonly ImportedPhoto[];
  readonly error?: string;
}

/** 一段分组：标题、地点小字和这一段的照片。 */
interface Bucket {
  readonly key: string;
  readonly head: string;
  readonly sub: string;
  readonly items: readonly PhotoAsset[];
}

const LIBRARY_VIEWS = [
  ['Library', 'g-gallery', 'apps.photos.library'],
  ['Recents', 'g-clock-a', 'apps.photos.recents'],
  ['Favourites', 'g-star', 'apps.photos.favourites'],
  ['Memories', 'g-star', 'apps.photos.memories']
] as const;

const GROUPS = [
  { name: 'Years', key: 'apps.photos.years' },
  { name: 'Months', key: 'apps.photos.months' },
  { name: 'Days', key: 'apps.photos.days' },
  { name: 'All', key: 'apps.photos.all' }
] as const;

/** 侧栏视图名的目录键；名字不在清单里时原样返回。 */
const viewKey = (name: string): string => {
  if (name === IMPORTED_ALBUM) return 'apps.photos.imports';
  if (name === RECENTLY_DELETED) return 'apps.photos.recentlyDeleted';
  return LIBRARY_VIEWS.find(([viewName]) => viewName === name)?.[2] ?? name;
};

/** 「回忆」只挑这几个相簿。 */
const MEMORY_ALBUMS = ['Skies', 'Travel', 'Coast'];

const COLUMNS: Readonly<Record<PhotoGroup, string>> = {
  Years: 'repeat(auto-fill,minmax(min(100%, 300px),1fr))',
  Months: 'repeat(auto-fill,minmax(min(100%, 215px),1fr))',
  Days: 'repeat(auto-fill,minmax(min(100%, 160px),1fr))',
  All: 'repeat(auto-fill,minmax(min(100%, var(--photo-size)),1fr))'
};

const groupKey = (photo: PhotoAsset, group: PhotoGroup): string => {
  if (group === 'Years') return photo.date.slice(0, 4);
  return group === 'Months' ? photo.date.slice(0, 7) : photo.date;
};

const headingOf = (key: string, date: string, group: PhotoGroup): string => {
  if (group === 'Years') return key;
  const day = photoDate(date);
  return group === 'Months' ? `${MONS[day.getMonth()]} ${day.getFullYear()}` : longDate(date);
};

/** 照片按分组归段；「照片」App 给每段配上其中出现的地点，这里也一样。 */
const bucketOf = (key: string, items: readonly PhotoAsset[], group: PhotoGroup): Bucket => {
  const places = [...new Set(items.map(photo => photo.place).filter(Boolean))];
  const more = places.length > 3 ? ` & ${places.length - 3} more` : '';
  return { key, head: headingOf(key, items[0].date, group), sub: places.slice(0, 3).join(' · ') + more, items };
};

/** 照片：图库、相簿、按年月日分组、详情查看、收藏、删除，以及从维基共享资源搜图导入；图库与相簿存在本地库里。 */
@Component({
  selector: 'app-photos',
  providers: [ContentActions],
  imports: [ContextMenuTrigger, FocusTrap, Icon, PhotoSrc, ResizableSidebar, TrafficLights],
  host: {
    style: 'display: contents',
    '(keydown)': 'key($event)',
    '(dragover)': 'dragOver($event)',
    '(dragleave)': 'dragLeave($event)',
    '(drop)': 'drop($event)'
  },
  templateUrl: './photos.html',
  styleUrl: './photos.scss'
})
export class PhotosApp {
  private readonly win = inject(DesktopWindow);
  private readonly library = inject(DesktopAppServices).get(PhotoLibrary);
  private readonly toast = inject(Toast);
  private readonly popover = inject(PopoverService);
  private readonly wm = inject(WindowManager);
  private readonly mail = inject(MailComposer);
  private readonly injector = inject(Injector);
  private readonly searchField = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');
  private destroyed = false;
  private anchor: PhotoAsset['id'] | null = null;

  protected readonly deleteMessageId = `${this.win.id}-delete-message`;
  protected readonly i18n = usePhotosI18n();
  protected readonly writing = signal(false);
  protected readonly writeError = signal('');
  protected readonly dropping = signal(false);
  protected readonly importing = signal(false);
  protected readonly fileTypes = PHOTO_FILE_TYPES;
  protected readonly actions = inject(ContentActions);
  protected readonly libraryViews = LIBRARY_VIEWS;
  protected readonly groups = GROUPS;
  protected readonly skeletons = Array.from({ length: 8 }, (_, n) => n);
  protected readonly loaded = this.library.loaded;
  protected readonly longDate = longDate;
  protected readonly thumbAt = thumbAt;
  protected readonly view = signal('Library');
  protected readonly recentlyDeleted = RECENTLY_DELETED;
  protected readonly importedAlbum = IMPORTED_ALBUM;
  protected readonly localPhotoId = localPhotoId;
  protected readonly group = signal<PhotoGroup>('All');
  protected readonly compactSidebar = signal(false);
  /** 正在查看的照片（详情页）。 */
  protected readonly opened = signal<string | null>(null);
  /** 网格里选中的格子；点一下只换选中，不重绘，双击才打开。 */
  protected readonly picked = signal<readonly string[]>([]);
  protected readonly tileSize = signal(108);
  /** 详情页的缩放档位（1 / 2 / 4）。 */
  protected readonly zoom = signal(1);
  /** 等确认删除的照片。 */
  protected readonly confirmDelete = signal<readonly PhotoAsset[] | null>(null);
  protected readonly query = signal('');
  protected readonly web = signal<WebState | null>(null);
  protected readonly info = signal(true);
  /** 侧栏相簿；第一次导入时再多出「Imported」。 */
  protected readonly albums = computed(() =>
    this.library
      .albums()
      .map(album => album.name)
      .filter(name => name !== IMPORTED_ALBUM)
  );

  /** 当前侧栏选择与搜索词对应的照片；废纸篓里的照片只出现在 Recently Deleted。 */
  protected readonly list = computed(() => {
    const view = this.view();
    let photos = this.library.photos();
    const trash = this.library.trash();
    photos = photos.filter(photo => trash.has(photo.id) === (view === RECENTLY_DELETED));
    if (view !== RECENTLY_DELETED) {
      if (view === 'Favourites') photos = photos.filter(photo => photo.favourite);
      else if (view === 'Recents') photos = photos.slice(0, 18);
      else if (view === 'Memories') photos = photos.filter(photo => MEMORY_ALBUMS.includes(photo.album));
      else if (view !== 'Library') photos = photos.filter(photo => photo.album === view);
    }
    const query = this.query().toLowerCase();
    if (!query) return photos;
    return photos.filter(photo =>
      [photo.title, photo.place, photo.album, photo.credit, photo.date].join(' ').toLowerCase().includes(query)
    );
  });
  protected readonly detail = computed(() => !!this.selected());
  protected readonly big = computed(() => this.group() !== 'All');
  protected readonly columns = computed(() => COLUMNS[this.group()]);
  protected readonly selected = computed(() => this.list().find(photo => photo.id === this.opened()));
  protected readonly selection = computed(() => {
    const selected = this.selected();
    if (selected) return [selected];
    const ids = new Set(this.picked());
    return this.list().filter(photo => ids.has(photo.id));
  });
  protected readonly current = computed(() => this.selection().at(-1));
  protected readonly position = computed(() => this.list().findIndex(photo => photo.id === this.opened()) + 1);
  protected readonly buckets = computed<readonly Bucket[]>(() => {
    const list = this.list();
    const group = this.group();
    if (group === 'All') return [{ key: '', head: '', sub: '', items: list }];
    const buckets = new Map<string, PhotoAsset[]>();
    for (const photo of list) {
      const key = groupKey(photo, group);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(photo);
      else buckets.set(key, [photo]);
    }
    return [...buckets].map(([key, items]) => bucketOf(key, items, group));
  });
  protected readonly title = computed(() => {
    const photo = this.current();
    if (this.detail()) return photo ? photo.title : this.i18n.t(viewKey(this.view()));
    return this.query() ?
        this.i18n.t('apps.photos.searchTitle', { query: this.query() })
      : this.i18n.t(viewKey(this.view()));
  });
  protected readonly status = computed(() => {
    const photo = this.current();
    if (this.detail() && photo) return [photo.place, photo.date, photo.credit].filter(Boolean).join(' · ');
    const selected = this.selection().length;
    if (selected > 0) return this.i18n.t('apps.photos.selectedCount', { count: selected });
    const count = this.list().length;
    const favourites = this.list().filter(item => item.favourite).length;
    const web = this.web();
    const found = web ? this.i18n.t('apps.photos.fromCommons', { count: web.items.length }) : '';
    const tail =
      this.query() ? found
      : this.view() === RECENTLY_DELETED ? ''
      : this.i18n.t(favourites === 1 ? 'apps.photos.favouritesCountOne' : 'apps.photos.favouritesCountMany', {
          count: favourites
        });
    return [this.i18n.t(count === 1 ? 'apps.photos.photoCountOne' : 'apps.photos.photoCountMany', { count }), tail]
      .filter(Boolean)
      .join(' · ');
  });
  protected readonly webHeading = computed(() => {
    const web = this.web();
    if (!web) return '';
    if (web.loading) return this.i18n.t('apps.photos.searching', { query: web.q });
    if (web.error) return web.error;
    return web.items.length ?
        this.i18n.t('apps.photos.webResults', { count: web.items.length })
      : this.i18n.t('apps.photos.nothingFound', { query: web.q });
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(
      computed(() =>
        menus.standard('photos', {
          [this.i18n.t('shell.menu.sectionFile')]: [
            {
              id: 'n',
              label: this.i18n.t('shell.menu.newWindow'),
              key: '⌘N',
              run: () => this.wm.open('photos', { force: true })
            },
            {
              id: 'import',
              label: this.i18n.t('apps.photos.import'),
              key: '⇧⌘I',
              disabled: this.writing() || !!this.confirmDelete(),
              run: () => this.chooseFiles()
            },
            '-',
            { id: 'w', label: this.i18n.t('shell.menu.closeWindow'), key: '⌘W', run: () => this.wm.closeFront() }
          ],
          [this.i18n.t('shell.menu.sectionView')]: [
            {
              id: 'y',
              label: this.i18n.t('apps.photos.years'),
              run: () => this.setGroup('Years'),
              checked: this.group() === 'Years'
            },
            {
              id: 'm',
              label: this.i18n.t('apps.photos.months'),
              run: () => this.setGroup('Months'),
              checked: this.group() === 'Months'
            },
            {
              id: 'd',
              label: this.i18n.t('apps.photos.days'),
              run: () => this.setGroup('Days'),
              checked: this.group() === 'Days'
            },
            {
              id: 'a',
              label: this.i18n.t('apps.photos.allPhotos'),
              checked: this.group() === 'All',
              run: () => this.setGroup('All')
            },
            '-',
            {
              id: 'zi',
              label: this.i18n.t('apps.photos.zoomIn'),
              key: '⌘+',
              disabled: !this.detail(),
              run: () => this.zoomIn()
            },
            {
              id: 'zo',
              label: this.i18n.t('apps.photos.zoomOut'),
              key: '⌘-',
              disabled: !this.detail(),
              run: () => this.zoomOut()
            }
          ]
        })
      )
    );
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));

    /* 打开的照片在底部胶片条里居中。 */
    afterRenderEffect(() => {
      this.opened();
      const box = this.strip()?.nativeElement;
      const on = box?.querySelector<HTMLElement>('.on');
      if (box && on) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.offsetWidth / 2;
    });
  }

  /**
   * 键盘：详情页方向键翻页、Esc 回网格；网格里方向键移动选中（Enter 由格子自己处理为打开）。
   * 搜索框里的按键不落到这里。
   */
  protected key(event: KeyboardEvent): void {
    const target = event.target as Element;
    if (target.closest('input, textarea, [contenteditable="true"]')) return;
    /* 确认弹层开着时，Esc 与 Tab 由弹层自己处理，其余按键不落在照片上。 */
    if (this.confirmDelete() || event.defaultPrevented) return;
    if ((event.key === 'Delete' || event.key === 'Backspace') && this.selection().length) {
      event.preventDefault();
      this.remove();
      return;
    }
    if (!target.closest('[data-pbody]')) return;
    if (this.detail()) {
      if (event.key === 'ArrowRight') this.keyStep(event, 1);
      if (event.key === 'ArrowLeft') this.keyStep(event, -1);
      if (event.key === 'Escape') {
        event.preventDefault();
        this.back();
      }
      return;
    }
    const moveBy =
      event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1
      : 0;
    if (!moveBy) return;
    event.preventDefault();
    const photos = this.list();
    if (!photos.length) return;
    const at = photos.findIndex(
      photo => photo.id === (target.closest('[data-pi]')?.getAttribute('data-pi') ?? this.anchor)
    );
    const next = photos[at < 0 ? 0 : (at + moveBy + photos.length) % photos.length].id;
    this.select(next, event);
    this.focusTile(next);
  }

  protected show(view: string): void {
    this.view.set(view);
    this.clearSelection();
    this.opened.set(null);
    this.zoom.set(1);
    this.query.set('');
    this.web.set(null);
    this.searchField().nativeElement.value = '';
  }

  protected setGroup(group: PhotoGroup): void {
    this.group.set(group);
    this.opened.set(null);
    this.zoom.set(1);
  }

  protected pickTile(event: MouseEvent, id: PhotoAsset['id']): void {
    event.stopPropagation();
    (event.currentTarget as HTMLButtonElement).focus({ preventScroll: true });
    this.select(id, event);
  }

  protected select(id: PhotoAsset['id'], event?: MouseEvent | KeyboardEvent): void {
    const additive = event?.metaKey || event?.ctrlKey;
    if (event?.shiftKey && this.anchor) {
      const ids = this.list().map(photo => photo.id);
      const from = ids.indexOf(this.anchor);
      const to = ids.indexOf(id);
      if (from >= 0 && to >= 0) {
        const range = ids.slice(Math.min(from, to), Math.max(from, to) + 1);
        this.picked.set(additive ? [...new Set([...this.picked(), ...range])] : range);
        return;
      }
    }
    this.anchor = id;
    const picked = this.picked();
    this.picked.set(
      !additive ? [id]
      : picked.includes(id) ? picked.filter(item => item !== id)
      : [...picked, id]
    );
  }

  protected clearSelection(): void {
    this.anchor = null;
    this.picked.set([]);
  }

  protected setTileSize(event: Event): void {
    this.tileSize.set((event.target as HTMLInputElement).valueAsNumber);
  }

  protected open(id: PhotoAsset['id']): void {
    this.opened.set(id);
    this.select(id);
    this.zoom.set(1);
    this.body().nativeElement.focus();
  }

  protected back(): void {
    const id = this.opened();
    this.opened.set(null);
    this.zoom.set(1);
    if (id) afterNextRender(() => this.focusTile(id), { injector: this.injector });
  }

  protected step(delta: number): void {
    const list = this.list();
    const at = list.findIndex(photo => photo.id === this.opened());
    if (at < 0) return;
    this.open(list[(at + delta + list.length) % list.length].id);
  }

  protected async toggleFavourite(): Promise<void> {
    const photo = this.current();
    if (!photo) {
      this.toast.show('apps.photos.selectPhotoFirst');
      return;
    }
    const favourite = await this.write(() => this.library.toggleFavourite(photo));
    if (favourite === undefined) return;
    this.toast.show(favourite ? 'apps.photos.addedToFavourites' : 'apps.photos.removedFromFavourites');
  }

  protected remove(): void {
    const photos = this.selection();
    if (!photos.length || this.writing()) return;
    this.writeError.set('');
    this.confirmDelete.set(photos);
  }

  protected cancelDelete(): void {
    if (this.writing()) return;
    this.writeError.set('');
    this.confirmDelete.set(null);
  }

  protected async deletePhoto(): Promise<void> {
    const photos = this.confirmDelete();
    if (!photos?.length) return;
    const permanent = this.view() === RECENTLY_DELETED;
    await this.write(async () => {
      if (permanent) await this.deleteOriginals(photos);
      else await this.library.trashPhotos(photos);
      this.confirmDelete.set(null);
      this.opened.set(null);
      this.clearSelection();
      this.toast.show(this.deleteMessage(photos, permanent));
    });
  }

  protected async recover(): Promise<void> {
    const photos = this.selection();
    if (!photos.length) return;
    await this.write(async () => {
      await this.library.restorePhotos(photos);
      this.opened.set(null);
      this.clearSelection();
      this.toast.show(
        photos.length === 1 ?
          this.i18n.t('apps.photos.recovered', { name: photos[0].title })
        : this.i18n.t('apps.photos.recoveredCount', { count: photos.length })
      );
    });
  }

  protected menu(event: ContextMenuRequest, photo: PhotoAsset): void {
    if (!this.picked().includes(photo.id)) this.select(photo.id);
    const one = this.selection().length === 1;
    const trashed = this.view() === RECENTLY_DELETED;
    this.popover.contextMenu(
      event,
      [
        ...(trashed ? [{ id: 'r', label: this.i18n.t('apps.photos.recover'), run: () => void this.recover() }]
        : one ?
          [
            {
              id: 'f',
              label: this.i18n.t(photo.favourite ? 'apps.photos.removeFromFavourites' : 'apps.photos.addToFavourites'),
              run: () => void this.toggleFavourite()
            },
            ...(!localPhotoId(photo.thumb) ?
              [
                {
                  id: 'c',
                  label: this.i18n.t('apps.photos.copyImageAddress'),
                  disabled: this.actions.busy(),
                  run: () => this.actions.copy(photo.thumb)
                }
              ]
            : [])
          ]
        : []),
        {
          id: 'd',
          label: this.i18n.t(trashed ? 'apps.photos.deletePermanently' : 'apps.photos.delete'),
          disabled: this.writing(),
          run: () => this.remove()
        }
      ],
      this.i18n.t('apps.photos.photoAria')
    );
  }

  /** ⌘+ / ⌘- 与工具栏共用：放大一档。 */
  protected zoomIn(): void {
    this.zoom.set(zoomStep(this.zoom(), 1));
  }

  protected zoomOut(): void {
    this.zoom.set(zoomStep(this.zoom(), -1));
  }

  /** 详情页双击：1 与 2 之间来回；点在翻页按钮上不算。 */
  protected toggleZoom(event: MouseEvent): void {
    if ((event.target as Element).closest('button')) return;
    this.zoom.set(this.zoom() > 1 ? 1 : 2);
  }

  /** 滚轮缩放：指针压住的点尽量留在原地。 */
  protected wheelZoom(event: WheelEvent): void {
    if (!this.detail()) return;
    event.preventDefault();
    const next = zoomStep(this.zoom(), event.deltaY < 0 ? 1 : -1);
    if (next === this.zoom()) return;
    const stage = event.currentTarget as HTMLElement;
    const rect = stage.getBoundingClientRect();
    const anchorX = event.clientX - rect.left;
    const anchorY = event.clientY - rect.top;
    const before = { left: stage.scrollLeft, top: stage.scrollTop, width: Math.max(1, stage.scrollWidth) };
    this.zoom.set(next);
    afterNextRender(
      () => {
        const scale = stage.scrollWidth / before.width;
        stage.scrollLeft = (before.left + anchorX) * scale - anchorX;
        stage.scrollTop = (before.top + anchorY) * scale - anchorY;
      },
      { injector: this.injector }
    );
  }

  protected toggleInfo(): void {
    this.info.update(on => !on);
  }

  protected find(text: string): void {
    this.clearSelection();
    this.query.set(text.trim());
    this.opened.set(null);
    this.web.set(null);
  }

  /** 回车直接去网上找，就像照片 App 在图库没有结果时转向在线结果。 */
  protected searchWeb(): void {
    const query = this.query();
    if (query) void this.search(query);
  }

  /** 导入一张网上的照片：加进图库，侧栏第一次会多出「Imported」。 */
  protected async add(index: number): Promise<void> {
    const item = this.web()?.items[index];
    if (!item) return;
    const photo = await this.write(() => this.library.add(item));
    if (!photo) return;
    this.select(photo.id);
    this.toast.show('apps.photos.addedToLibrary', { name: photo.title });
  }

  protected toolbarMenu(anchor: HTMLElement, event: MouseEvent): void {
    this.popover.menuUnder(
      anchor,
      [
        {
          id: 'sidebar',
          label: this.i18n.t(this.compactSidebar() ? 'shell.menu.hideSidebar' : 'shell.menu.showSidebar'),
          run: () => this.compactSidebar.update(open => !open)
        },
        ...this.photoActions(),
        { id: 'share', label: this.i18n.t('apps.photos.share'), submenu: this.shareItems() }
      ],
      { keyboard: event.detail === 0, label: this.i18n.t('shell.menu.moreActions') }
    );
  }

  protected share(anchor: Element, event: MouseEvent): void {
    this.popover.menuUnder(anchor, this.shareItems(), {
      keyboard: event.detail === 0,
      label: this.i18n.t('apps.photos.sharingAria')
    });
  }

  protected chooseFiles(): void {
    if (!this.writing() && !this.confirmDelete()) this.picker().nativeElement.click();
  }

  protected choose(event: Event): void {
    const picker = event.target as HTMLInputElement;
    const files = Array.from(picker.files ?? []);
    picker.value = '';
    void this.importFiles(files);
  }

  protected dragOver(event: DragEvent): void {
    const transfer = fileTransfer(event);
    if (!transfer) return;
    event.preventDefault();
    event.stopPropagation();
    const accepting = !this.writing() && !this.confirmDelete();
    transfer.dropEffect = accepting ? 'copy' : 'none';
    this.dropping.set(accepting);
  }

  protected dragLeave(event: DragEvent): void {
    const panel = event.currentTarget as HTMLElement;
    if (event.relatedTarget instanceof Node && panel.contains(event.relatedTarget)) return;
    this.dropping.set(false);
  }

  protected drop(event: DragEvent): void {
    const transfer = fileTransfer(event);
    if (!transfer) return;
    event.preventDefault();
    event.stopPropagation();
    this.dropping.set(false);
    void this.importFiles(Array.from(transfer.files));
  }

  private photoActions(): MenuEntry[] {
    const disabled = this.writing() || !this.selection().length;
    if (!this.detail() && this.view() === this.recentlyDeleted) {
      return [
        { id: 'recover', label: this.i18n.t('apps.photos.recover'), disabled, run: () => this.recover() },
        { id: 'remove', label: this.i18n.t('apps.photos.deletePermanently'), disabled, run: () => this.remove() }
      ];
    }
    return [
      {
        id: 'favorite',
        label: this.i18n.t('apps.photos.favourite'),
        checked: !!this.current()?.favourite,
        disabled: this.writing() || this.selection().length !== 1,
        run: () => void this.toggleFavourite()
      },
      ...(this.detail() ? [{ id: 'info', label: this.i18n.t('apps.photos.info'), run: () => this.toggleInfo() }] : [])
    ];
  }

  private shareItems(): MenuEntry[] {
    const photo = this.current();
    const online = photo && !localPhotoId(photo.thumb) ? photo : undefined;
    return [
      {
        id: 'm',
        label: this.i18n.t('apps.photos.mailDraft'),
        icon: 'g-compose',
        disabled: !photo,
        run: () => photo && this.mail.compose(photo.title, '', online?.thumb ?? '')
      },
      {
        id: 'g',
        label: this.i18n.t('apps.photos.openMessages'),
        icon: 'g-facetime',
        run: () => this.wm.open('messages')
      },
      '-',
      {
        id: 'c',
        label: this.i18n.t('apps.photos.copyImageAddress'),
        disabled: !online || this.actions.busy(),
        run: () => online && this.actions.copy(online.thumb)
      },
      {
        id: 'w',
        label: this.i18n.t('apps.photos.openOnCommons'),
        disabled: !!photo && !online,
        run: () => {
          if (online) this.wm.open('safari', { url: online.thumb });
          else this.toast.show('apps.photos.selectPhotoFirst');
        }
      }
    ];
  }

  private async importFiles(files: readonly File[]): Promise<void> {
    if (!files.length || this.writing() || this.confirmDelete()) return;
    this.importing.set(true);
    const result = await this.write(async () => {
      let count = 0;
      const errors: string[] = [];
      for (const file of files) {
        const input = await readLocalPhoto(file);
        if (typeof input === 'string') {
          errors.push(
            this.i18n.t(input === 'size' ? 'apps.photos.fileTooLarge' : 'apps.photos.invalidFile', { name: file.name })
          );
          continue;
        }
        try {
          await this.library.addLocal(input);
          count += 1;
        } catch (error) {
          errors.push(`${file.name} · ${localWriteFailureMessage(error, key => this.i18n.t(key))}`);
        }
      }
      return { count, errors };
    });
    this.importing.set(false);
    if (this.destroyed || !result) return;
    if (result.count) {
      this.show(IMPORTED_ALBUM);
      const key = result.count === 1 ? 'apps.photos.importedOne' : 'apps.photos.importedCount';
      this.toast.show(this.i18n.t(key, { count: result.count }));
    }
    if (result.errors.length) this.writeError.set(result.errors.join('\n'));
  }

  private async deleteOriginals(photos: readonly PhotoAsset[]): Promise<void> {
    for (const photo of photos) {
      await this.library.remove(photo);
      this.confirmDelete.update(remaining => remaining?.slice(1) ?? null);
    }
  }

  private deleteMessage(photos: readonly PhotoAsset[], permanent: boolean): string {
    if (photos.length === 1) {
      return this.i18n.t(permanent ? 'apps.photos.deletedPermanently' : 'apps.photos.movedToRecentlyDeleted', {
        name: photos[0].title
      });
    }
    return this.i18n.t(permanent ? 'apps.photos.deletedCount' : 'apps.photos.trashedCount', { count: photos.length });
  }

  private focusTile(id: string): void {
    this.body()
      .nativeElement.querySelector<HTMLElement>(`[data-pi="${CSS.escape(id)}"]`)
      ?.focus();
  }

  private async write<T>(operation: () => Promise<T>): Promise<T | undefined> {
    if (this.writing()) return;
    this.writing.set(true);
    this.writeError.set('');
    try {
      return await operation();
    } catch (error) {
      this.writeError.set(localWriteFailureMessage(error, key => this.i18n.t(key)));
      return undefined;
    } finally {
      this.writing.set(false);
    }
  }

  private keyStep(event: KeyboardEvent, delta: number): void {
    event.preventDefault();
    this.step(delta);
  }

  /** 在共享资源上搜图；较慢的旧搜索不能盖掉较新的那次。 */
  private async search(query: string): Promise<void> {
    this.web.set({ q: query, loading: true, items: [] });
    let result: WebState;
    try {
      result = { q: query, items: await searchCommons(query) };
    } catch {
      result = {
        q: query,
        items: [],
        error: this.i18n.t(navigator.onLine ? 'error.photos.commonsNoAnswer' : 'error.photos.offline')
      };
    }
    if (this.destroyed || this.web()?.q !== query) return;
    this.web.set(result);
  }
}
