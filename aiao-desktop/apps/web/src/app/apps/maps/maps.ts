import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ElementRef,
  Renderer2,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  untracked,
  viewChild
} from '@angular/core';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { Preferences } from '../../data/preferences';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { MenuEntry } from '../../services/menu';
import { PopoverService } from '../../services/popover';
import { SystemState } from '../../services/system-state';
import { Toast } from '../../services/toast';
import { clamp } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import {
  CUPERTINO,
  TILE,
  arrowDelta,
  latAt,
  lonAt,
  mapScale,
  pinOffset,
  pointLatLon,
  tileUrl,
  worldX,
  worldY,
  zoomForBox
} from './maps-geo';
import { MapsKey } from './maps-key';
import { HOME_SPOT, MAP_LANDMARKS, PlaceSpot, mapLinks, samePlace } from './maps-places';
import { isPlaceSpotList, recordRecent, suggestRecent } from './maps-suggest';
import { MapPlace } from './maps.entities';

import { Place, searchPlaces } from './maps-search';

/** 搜索结果面板的几种状态。 */
type MapResults =
  | { readonly status: 'searching' }
  | { readonly status: 'empty'; readonly query: string }
  | { readonly status: 'failed'; readonly query: string }
  | { readonly status: 'local'; readonly spots: readonly PlaceSpot[] }
  | { readonly status: 'hits'; readonly hits: readonly Place[] };

const RECENT_KEY = 'maps:recent';
const SEARCH_INTERVAL = 1_000;

interface TileEntry {
  readonly img: HTMLImageElement;
  readonly z: number;
  readonly x: number;
  readonly y: number;
}

/** 一次拖动：起点指针、起点的世界像素坐标，以及是否真的动过。 */
interface Drag {
  readonly pointerId: number;
  readonly x: number;
  readonly y: number;
  readonly worldX: number;
  readonly worldY: number;
  moved: boolean;
}

const MIN_ZOOM = 2;
const MAX_ZOOM = 19;
const TILE_CHECK_TIMEOUT = 10_000;
/** 点在这些浮层上不拖动也不双击缩放。 */
const OVERLAYS = '.map-tools,.card,.results,.offline,.map-attribution';

const placeName = (place: Place): string => place.name || place.display_name.split(',')[0];

const titleIs = (title: string) => ({
  combinator: 'and' as const,
  rules: [{ field: 'title' as const, operator: '=' as const, value: title }]
});

/**
 * 地图：Web Mercator 的 256px 瓦片放在一个整体平移的图层里，支持拖动、滚轮与双击缩放、搜索和落针。
 * 视口与选中的地点各自独立，收藏与最近地点由本地库保存。
 */
@Component({
  selector: 'app-maps',
  imports: [Icon, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './maps.html',
  styleUrl: './maps.scss'
})
export class MapsApp {
  private readonly win = inject(DesktopWindow);
  private readonly system = inject(SystemState);
  private readonly mapsKey = inject(MapsKey);
  private readonly toast = inject(Toast);
  private readonly renderer = inject(Renderer2);
  private readonly data = inject(DesktopData);
  private readonly popover = inject(PopoverService);
  private readonly preferences = inject(Preferences);
  private readonly mapBox = viewChild.required<ElementRef<HTMLElement>>('mapBox');
  /** 收藏的地点，按收藏先后。 */
  private readonly places = liveQuery(
    () => MapPlace.findAll({ where: ALL_ROWS, orderBy: [{ field: 'createdAt', sort: 'asc' }] }),
    [],
    MapPlace
  );
  private readonly pane = viewChild.required<ElementRef<HTMLElement>>('pane');
  private readonly pin = viewChild.required<ElementRef<SVGElement>>('pin');
  private readonly tiles = new Map<string, TileEntry>();
  private z = CUPERTINO.zoom;
  private lat = CUPERTINO.lat;
  private lon = CUPERTINO.lon;
  /** 当前样式加载失败的瓦片数；资源错误不能直接当作断网。 */
  private fails = 0;
  /** 每次搜索或清空都加一，过期的响应不能再画结果。 */
  private searchSeq = 0;
  private searchController: AbortController | null = null;
  private tileGeneration = 0;
  private tileCheck: AbortController | undefined;
  private closed = false;
  private drag: Drag | null = null;
  private lastSearchRequest = -SEARCH_INTERVAL;
  protected readonly i18n = useI18n();
  protected readonly windowId = this.win.id;

  protected readonly sidebarOpen = signal(true);
  protected readonly query = signal('');
  protected readonly selected = signal(HOME_SPOT);
  protected readonly zoomLevel = signal(CUPERTINO.zoom);
  protected readonly minZoom = MIN_ZOOM;
  protected readonly maxZoom = MAX_ZOOM;
  protected readonly scale = signal(mapScale(CUPERTINO.lat, CUPERTINO.zoom), {
    equal: (a, b) => a.meters === b.meters && a.pixels === b.pixels
  });
  protected readonly recent = computed(() => this.preferences.get(RECENT_KEY, isPlaceSpotList) ?? []);
  protected readonly sections = computed(() => [
    { id: 'explore', title: this.i18n.t('apps.maps.explore'), icon: 'g-pin', spots: MAP_LANDMARKS },
    { id: 'favourites', title: this.i18n.t('apps.maps.sectionFavourites'), icon: 'g-star', spots: this.places() },
    { id: 'recent', title: this.i18n.t('apps.maps.recent'), icon: 'g-clock-a', spots: this.recent() }
  ]);
  protected readonly isFavourite = computed(() => this.places().some(place => samePlace(place, this.selected())));
  protected readonly saving = signal(false);
  protected readonly links = computed(() => mapLinks(this.selected()));
  protected readonly results = signal<MapResults | null>(null);
  protected readonly suggestions = computed(() => this.localMatches(this.query()));
  protected readonly offline = signal(false);
  protected readonly loadingTiles = signal(false);
  protected readonly hasMapKey = computed(() => this.mapsKey.value().length > 0);
  protected readonly editingMapKey = signal(false);
  protected readonly mapKeyEditorOpen = computed(() => !this.hasMapKey() || this.editingMapKey());
  protected readonly tileAccess = signal<'unchecked' | 'checking' | 'ready' | 'failed'>('unchecked');
  protected readonly placeName = placeName;
  protected readonly samePlace = samePlace;

  constructor() {
    const menus = inject(DesktopMenus);
    const destroyRef = inject(DestroyRef);
    /* 菜单名就是 standard() 的合并键：基础菜单的键是翻译后的分区名，覆盖与顺序都要用同一份翻译。 */
    const file = this.i18n.t('shell.menu.sectionFile');
    const edit = this.i18n.t('shell.menu.sectionEdit');
    const view = this.i18n.t('shell.menu.sectionView');
    const favourites = this.i18n.t('apps.maps.sectionFavourites');
    const windowSection = this.i18n.t('shell.menu.sectionWindow');
    const help = this.i18n.t('shell.menu.sectionHelp');
    this.win.setMenus(
      computed(() =>
        menus.standard(
          'maps',
          {
            [view]: [
              { id: 'zi', label: this.i18n.t('apps.maps.zoomIn'), key: '⌘+', run: () => this.zoom(1) },
              { id: 'zo', label: this.i18n.t('apps.maps.zoomOut'), key: '⌘-', run: () => this.zoom(-1) },
              '-',
              {
                id: 'home',
                label: this.i18n.t('apps.maps.goToCupertino'),
                run: () => this.choose(HOME_SPOT)
              }
            ],
            [favourites]: this.favouriteEntries()
          },
          [file, edit, view, favourites, windowSection, help]
        )
      )
    );
    destroyRef.onDestroy(() => {
      this.closed = true;
      this.searchController?.abort();
      this.tileCheck?.abort();
    });
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.layout());
      observer.observe(this.mapBox().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    afterRenderEffect(() => {
      this.system.theme();
      this.mapsKey.value();
      untracked(() => this.restyle());
    });
  }

  protected zoom(dir: number, ax = 0, ay = 0): void {
    const next = clamp(this.z + dir, MIN_ZOOM, MAX_ZOOM);
    if (next === this.z) return;
    /* 让指针下的那一点不动：先换算成经纬度，缩放后再把它放回同一个屏幕位置。 */
    const px = worldX(this.lon, this.z) + ax;
    const py = worldY(this.lat, this.z) + ay;
    const anchorLat = latAt(py, this.z);
    const anchorLon = lonAt(px, this.z);
    this.z = next;
    this.lon = lonAt(worldX(anchorLon, next) - ax, next);
    this.lat = latAt(clamp(worldY(anchorLat, next) - ay, 0, TILE * (1 << next)), next);
    this.layout();
  }

  protected down(event: PointerEvent): void {
    if (event.button !== 0 || this.drag || this.isOverlay(event)) return;
    this.mapBox().nativeElement.setPointerCapture(event.pointerId);
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      worldX: worldX(this.lon, this.z),
      worldY: worldY(this.lat, this.z),
      moved: false
    };
  }

  protected pan(event: PointerEvent): void {
    const drag = this.drag;
    if (drag?.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 2) return;
    drag.moved = true;
    this.lon = lonAt(drag.worldX - dx, this.z);
    this.lat = latAt(clamp(drag.worldY - dy, 0, TILE * (1 << this.z)), this.z);
    this.layout();
  }

  protected endDrag(event: PointerEvent): void {
    if (this.drag?.pointerId === event.pointerId) this.drag = null;
  }

  protected wheel(event: WheelEvent): void {
    if (this.isOverlay(event)) return;
    event.preventDefault();
    this.zoomAt(event, event.deltaY < 0 ? 1 : -1);
  }

  protected doubleClick(event: MouseEvent): void {
    if (this.isOverlay(event)) return;
    this.zoomAt(event, 1);
  }

  protected center(): void {
    this.goto(this.selected(), this.z);
  }

  protected copySelected(): void {
    const { latitude, longitude } = this.selected();
    void this.copyCoordinates({ lat: latitude, lon: longitude });
  }

  protected toggleFavourite(): void {
    void this.writeFavourite(this.selected(), !this.isFavourite());
  }

  /** 方向键平移：一次一块瓦片的距离；焦点在输入框或按钮上时不动。 */
  protected key(event: KeyboardEvent): void {
    if (this.isOverlay(event)) return;
    const delta = arrowDelta(event.key);
    if (!delta) return;
    event.preventDefault();
    this.panBy(delta[0], delta[1]);
  }

  /** 地图右键：落针、复制坐标、收藏与回 Cupertino。 */
  protected menu(event: MouseEvent): void {
    if (this.isOverlay(event)) return;
    event.preventDefault();
    const box = this.mapBox().nativeElement.getBoundingClientRect();
    const point = pointLatLon(
      this.lat,
      this.lon,
      this.z,
      event.clientX - box.left - box.width / 2,
      event.clientY - box.top - box.height / 2
    );
    const lon = point.lon - Math.floor((point.lon + 180) / 360) * 360;
    const spot: PlaceSpot = {
      title: this.i18n.t('apps.maps.droppedPin'),
      subtitle: `${point.lat.toFixed(4)}, ${lon.toFixed(4)}`,
      latitude: point.lat,
      longitude: lon,
      zoom: this.z
    };
    this.popover.contextMenu(
      event,
      [
        { id: 'pin', label: this.i18n.t('apps.maps.dropPin'), run: () => this.choose(spot) },
        {
          id: 'copy',
          label: this.i18n.t('apps.maps.copyCoordinates'),
          run: () => void this.copyCoordinates({ lat: point.lat, lon })
        },
        '-',
        {
          id: 'save',
          label: this.i18n.t('apps.maps.saveToFavourites'),
          run: () => void this.writeFavourite(spot, true)
        },
        { id: 'home', label: this.i18n.t('apps.maps.goToCupertino'), run: () => this.choose(HOME_SPOT) }
      ],
      this.i18n.t('apps.maps.actions')
    );
  }

  protected input(query: string): void {
    this.clearResults();
    this.query.set(query);
  }

  protected find(event: Event): void {
    event.preventDefault();
    const query = this.query().trim();
    if (!query) return;
    const spots = this.suggestions();
    if (!spots.length) {
      void this.search(query);
      return;
    }
    this.clearResults();
    this.results.set({ status: 'local', spots });
  }

  protected dismiss(): void {
    this.input('');
  }

  protected pick(place: Place): void {
    this.choose({
      title: placeName(place),
      subtitle: place.display_name.split(',').slice(1, 4).join(',').trim(),
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      zoom: place.boundingbox ? zoomForBox(place.boundingbox.map(Number)) : 15
    });
  }

  protected choose({ title, subtitle, latitude, longitude, zoom }: PlaceSpot): void {
    const spot = { title, subtitle, latitude, longitude, zoom };
    this.goto(spot);
    this.recordSpot(spot);
    this.dismiss();
  }

  protected clearRecents(): void {
    void this.preferences.set(RECENT_KEY, []).catch(() => this.recentFailed());
  }

  protected openMapKeyEditor(input: HTMLInputElement): void {
    this.editingMapKey.set(true);
    requestAnimationFrame(() => input.focus());
  }

  protected applyMapKey(event: SubmitEvent, input: HTMLInputElement, opener: HTMLButtonElement): void {
    event.preventDefault();
    const key = input.value.trim();
    if (!key) return;
    if (key === this.mapsKey.value()) this.restyle();
    this.mapsKey.set(key);
    this.closeMapKeyEditor(input, opener);
  }

  protected closeMapKeyEditor(input: HTMLInputElement, opener: HTMLButtonElement): void {
    input.value = '';
    this.editingMapKey.set(false);
    opener.focus();
  }

  protected clearMapKey(input: HTMLInputElement): void {
    input.value = '';
    this.mapsKey.set('');
    input.focus();
  }

  protected retryTiles(): void {
    this.restyle();
  }

  protected retrySearch(): void {
    const panel = this.results();
    if (panel?.status === 'failed') void this.search(panel.query);
  }

  private localMatches(query: string): readonly PlaceSpot[] {
    const places = [...MAP_LANDMARKS, ...this.recent(), ...this.places()];
    const matches: PlaceSpot[] = [];
    for (const spot of suggestRecent(places, query)) {
      if (matches.some(item => samePlace(item, spot))) continue;
      matches.push(spot);
      if (matches.length === 6) break;
    }
    return matches;
  }

  private async writeFavourite(spot: PlaceSpot, keep: boolean): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      await this.data.transaction(async executor => {
        const places = executor.getRepository(MapPlace);
        const sameTitle = await places.find({ where: titleIs(spot.title) });
        const existing = sameTitle.find(place => samePlace(place, spot));
        if (keep && !existing) await places.create(this.data.instantiate(MapPlace, spot));
        if (!keep && existing) await places.remove(existing);
      });
      const key = keep ? 'apps.maps.addedToFavourites' : 'apps.maps.removedFromFavourites';
      this.toast.show(this.i18n.t(key, { name: spot.title }));
    } catch {
      this.toast.show(this.i18n.t('error.maps.favouriteFailed'));
    } finally {
      this.saving.set(false);
    }
  }

  /** 菜单栏 Favourites 菜单：每处收藏一项，点了回到那里。 */
  private favouriteEntries(): MenuEntry[] {
    const places = this.places();
    if (!places.length) return [{ id: 'none', label: this.i18n.t('apps.maps.noFavourites'), disabled: true }];
    return places.map(place => ({
      id: place.id,
      label: place.title,
      run: () => this.choose(place)
    }));
  }

  private zoomAt(event: MouseEvent, dir: number): void {
    const rect = this.mapBox().nativeElement.getBoundingClientRect();
    this.zoom(dir, event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
  }

  private isOverlay(event: Event): boolean {
    return event.target instanceof Element && event.target.closest(OVERLAYS) !== null;
  }

  private goto(spot: PlaceSpot, zoom = spot.zoom): void {
    this.selected.set(spot);
    this.lat = spot.latitude;
    this.lon = spot.longitude;
    this.z = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
    this.layout();
    /* 重放一遍落针动画，到达才看得见。 */
    const pin = this.pin().nativeElement;
    pin.style.animation = 'none';
    requestAnimationFrame(() => {
      pin.style.animation = '';
    });
  }

  private restyle(): void {
    this.tileGeneration++;
    this.tileCheck?.abort();
    this.tileAccess.set('unchecked');
    this.fails = 0;
    this.offline.set(false);
    this.loadingTiles.set(this.hasMapKey());
    this.tiles.forEach(tile => tile.img.remove());
    this.tiles.clear();
    this.layout();
  }

  private layout(): void {
    if (this.closed) return;
    const box = this.mapBox().nativeElement;
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (!width || !height) return;

    this.zoomLevel.set(this.z);
    this.scale.set(mapScale(this.lat, this.z));
    const offset = pinOffset({ latitude: this.lat, longitude: this.lon, zoom: this.z }, this.selected());
    const pin = this.pin().nativeElement;
    pin.style.left = `${width / 2 + offset.x}px`;
    pin.style.top = `${height / 2 + offset.y}px`;

    /* 视口左上角的世界像素坐标。 */
    const left = worldX(this.lon, this.z) - width / 2;
    const top = worldY(this.lat, this.z) - height / 2;
    /* 视口外各多留一格，拖动时露出来的是已加载的地图而不是底色。 */
    const range = {
      x0: Math.floor(left / TILE) - 1,
      x1: Math.floor((left + width) / TILE) + 1,
      y0: Math.floor(top / TILE) - 1,
      y1: Math.floor((top + height) / TILE) + 1
    };
    /* 亚像素偏移留在图层上，整块瓦片按网格摆放。 */
    this.renderer.setStyle(
      this.pane().nativeElement,
      'transform',
      `translate3d(${-Math.round(left)}px,${-Math.round(top)}px,0)`
    );
    const apiKey = this.mapsKey.value();
    if (!apiKey) return;
    if (this.tileAccess() === 'unchecked') void this.checkTileAccess(apiKey);
    if (this.tileAccess() !== 'ready') return;
    this.fill(range, apiKey);
    this.prune(range);
  }

  /** CARTO 的鉴权提示图也返回 HTTP 200，因此先验证当前中心点的 @2x 瓦片尺寸。 */
  private async checkTileAccess(apiKey: string): Promise<void> {
    this.tileAccess.set('checking');
    const controller = new AbortController();
    this.tileCheck = controller;
    const generation = this.tileGeneration;
    const tileCount = 1 << this.z;
    const x = Math.floor(worldX(this.lon, this.z) / TILE);
    const y = clamp(Math.floor(worldY(this.lat, this.z) / TILE), 0, tileCount - 1);
    const url = tileUrl(this.wrapTileX(x), y, this.z, this.system.theme() === 'dark', true, apiKey);
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(TILE_CHECK_TIMEOUT)]);
    try {
      const response = await fetch(url, { redirect: 'error', referrerPolicy: 'strict-origin', signal });
      if (!response.ok) throw new Error('CARTO tile unavailable');
      const tile = await createImageBitmap(await response.blob());
      const ready = tile.width === TILE * 2 && tile.height === TILE * 2;
      tile.close();
      this.finishTileCheck(generation, ready);
    } catch {
      this.finishTileCheck(generation, false);
    }
  }

  private finishTileCheck(generation: number, ready: boolean): void {
    if (this.closed || generation !== this.tileGeneration) return;
    this.tileCheck = undefined;
    this.tileAccess.set(ready ? 'ready' : 'failed');
    if (ready) this.layout();
    else this.online(false);
  }

  /** 地图在东西方向环绕，CARTO 只接收落在世界宽度内的横坐标。 */
  private wrapTileX(x: number): number {
    const columns = 1 << this.z;
    return ((x % columns) + columns) % columns;
  }

  private fill(range: { x0: number; x1: number; y0: number; y1: number }, apiKey: string): void {
    const rows = 1 << this.z;
    for (let x = range.x0; x <= range.x1; x++) {
      for (let y = Math.max(range.y0, 0); y <= Math.min(range.y1, rows - 1); y++) this.ensureTile(x, y, apiKey);
    }
  }

  private ensureTile(x: number, y: number, apiKey: string): void {
    const z = this.z;
    const wrapped = this.wrapTileX(x);
    const key = `${z}/${wrapped}/${y}/${x}`;
    if (this.tiles.has(key)) return;

    const img: HTMLImageElement = this.renderer.createElement('img');
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'strict-origin';
    this.renderer.setAttribute(img, 'alt', '');
    this.renderer.setStyle(img, 'left', `${x * TILE}px`);
    this.renderer.setStyle(img, 'top', `${y * TILE}px`);
    const generation = this.tileGeneration;
    this.renderer.listen(img, 'load', () => {
      if (generation !== this.tileGeneration || this.closed) return;
      this.renderer.addClass(img, 'in');
      this.online(true);
    });
    this.renderer.listen(img, 'error', () => {
      if (generation !== this.tileGeneration || this.closed) return;
      img.remove();
      if (this.tiles.get(key)?.img === img) this.tiles.delete(key);
      this.online(false);
    });
    img.src = tileUrl(wrapped, y, z, this.system.theme() === 'dark', devicePixelRatio > 1, apiKey);
    this.renderer.appendChild(this.pane().nativeElement, img);
    this.tiles.set(key, { img, z, x, y });
  }

  /** 丢掉滚出视野很远的瓦片，以及上一级缩放的全部瓦片，图层才不会无限长大。 */
  private prune(range: { x0: number; x1: number; y0: number; y1: number }): void {
    for (const [key, tile] of this.tiles) {
      const far = tile.x < range.x0 - 2 || tile.x > range.x1 + 2 || tile.y < range.y0 - 2 || tile.y > range.y1 + 2;
      if (tile.z === this.z && !far) continue;
      tile.img.remove();
      this.tiles.delete(key);
    }
  }

  /** 部分瓦片失败也保留提示，不能因另一张加载成功而掩盖缺失。 */
  private online(ok: boolean): void {
    if (this.closed) return;
    this.loadingTiles.set(false);
    if (!ok) this.fails++;
    this.offline.set(this.fails > 0);
  }

  private clearResults(): void {
    this.searchSeq++;
    this.searchController?.abort();
    this.searchController = null;
    this.results.set(null);
  }

  /** 按内容增量平移视图（方向键与拖动共用一套换算）。 */
  private panBy(dx: number, dy: number): void {
    this.lon = lonAt(worldX(this.lon, this.z) - dx, this.z);
    this.lat = latAt(clamp(worldY(this.lat, this.z) - dy, 0, TILE * (1 << this.z)), this.z);
    this.layout();
  }

  private recordSpot(spot: PlaceSpot): void {
    void this.preferences
      .update(RECENT_KEY, isPlaceSpotList, recent => recordRecent(recent ?? [], spot))
      .catch(() => this.recentFailed());
  }

  private recentFailed(): void {
    this.toast.show(this.i18n.t('error.maps.recentFailed'));
  }

  private async copyCoordinates(point: { lat: number; lon: number }): Promise<void> {
    const text = `${point.lat.toFixed(4)}, ${point.lon.toFixed(4)}`;
    try {
      await navigator.clipboard.writeText(text);
      this.toast.show(this.i18n.t('apps.maps.coordinatesCopied'));
    } catch {
      this.toast.show(this.i18n.t('error.maps.copyFailed', { coords: text }));
    }
  }

  /** 只有明确提交的在线搜索会访问 Nominatim，两次请求至少间隔一秒。 */
  private async search(query: string): Promise<void> {
    if (!query) return;
    this.clearResults();
    const seq = this.searchSeq;
    this.results.set({ status: 'searching' });
    const controller = new AbortController();
    this.searchController = controller;
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const delay = this.lastSearchRequest + SEARCH_INTERVAL - performance.now();
      if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay));
      if (controller.signal.aborted) return;
      this.lastSearchRequest = performance.now();
      const hits = await searchPlaces(query, controller.signal);
      if (this.closed || seq !== this.searchSeq) return;
      this.results.set(hits.length ? { status: 'hits', hits } : { status: 'empty', query });
    } catch {
      if (!this.closed && seq === this.searchSeq) this.results.set({ status: 'failed', query });
    } finally {
      clearTimeout(timeout);
      if (seq === this.searchSeq) this.searchController = null;
    }
  }
}
