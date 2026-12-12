import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren
} from '@angular/core';
import type { RenderTask } from 'pdfjs-dist';
import { GlobalWorkerOptions, RenderingCancelledException } from 'pdfjs-dist';

import { extensionOf, fileKind, mimeTypeOf } from '../../disk/disk-kinds';
import { MAX_IMPORT_BYTES } from '../../disk/file-operations';
import { ContentActions } from '../../services/content-actions';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { FilePanelTicket, FilePanels } from '../../services/file-panels';
import { FileSystem, describeDiskError } from '../../services/file-system';
import { PopoverService } from '../../services/popover';
import { PrintableContent, printableText } from '../../services/print-document';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { diskKindLabel } from '../../shared/disk-kind-label';
import { clamp } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { imageDataUrl } from '../../shared/image-url';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { TrafficLights } from '../../shared/traffic-lights';
import { MailComposer } from '../mail/mail-composer';
import { OpenedPdf, PdfTextItem, openPdf } from './pdf-viewer';
import { PdfLayerSpan, PdfSearchResult, findPageHits, layerSpans, searchPdf } from './preview-find';
import { PreviewSize, fitPreviewScale, rotatePreviewSize } from './preview-geometry';
import { usePreviewI18n } from './preview-i18n';

/** pdf.js 的 worker 由构建配置随应用发布（`pdfjs/pdf.worker.min.mjs`）。 */
GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs', document.baseURI).href;

/** 预览窗口里显示什么：读取中、按页渲染的 PDF、图片、本地视频，或打不开的原因。 */
type PreviewView =
  | { readonly kind: 'empty' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'pdf' }
  | { readonly kind: 'image'; readonly url: string }
  | { readonly kind: 'video'; readonly url: string }
  | { readonly kind: 'failed'; readonly reason: string };

const IMAGE_TYPES: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  heic: 'image/heic'
};
const OPEN_TYPES = ['.pdf', ...Object.keys(IMAGE_TYPES).map(extension => `.${extension}`), 'video/*'];

/**
 * 预览能打开的文件上限，与浏览器一次导入的上限一致。文件整个读进内存，视频还要再复制一份拼成 Blob、PDF 交给 pdf.js
 * 时也会复制，瞬时内存是文件大小的两三倍；更大的文件（例如宿主文件系统里的影片）读之前就拦下，不让标签页被撑爆。
 */
const MAX_PREVIEW_BYTES = MAX_IMPORT_BYTES;

/** 缩略图宽度（CSS 像素）。 */
const THUMB_WIDTH = 72;

interface RenderedPage {
  readonly number: number;
  readonly scale: number;
  readonly rotation: number;
}

/** 预览：PDF 按页渲染（D-28），图片直接显示，影片交给浏览器解码；支持缩放、旋转、缩略图、键盘翻页与 PDF 文本查找。 */
@Component({
  selector: 'app-preview',
  imports: [Icon, ResizableSidebar, TrafficLights],
  providers: [ContentActions],
  host: {
    style: 'display: contents',
    '(document:keydown)': 'pageKeys($event)'
  },
  templateUrl: './preview.html',
  styleUrl: './preview.scss'
})
export class PreviewApp {
  private readonly win = inject(DesktopWindow);
  private readonly fs = inject(FileSystem);
  private readonly panels = inject(FilePanels);
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);
  private readonly wm = inject(WindowManager);
  private readonly mail = inject(MailComposer);
  private readonly injector = inject(Injector);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly findButton = viewChild<ElementRef<HTMLButtonElement>>('findButton');
  private readonly pageButton = viewChild<ElementRef<HTMLButtonElement>>('pageButton');
  private readonly pdfCanvas = viewChild<ElementRef<HTMLCanvasElement>>('pdfCanvas');
  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  private readonly pageInput = viewChild<ElementRef<HTMLInputElement>>('pageInput');
  private readonly thumbs = viewChildren<ElementRef<HTMLCanvasElement>>('thumb');
  private readonly movie = viewChild<ElementRef<HTMLVideoElement>>('movie');
  private videoUrl: string | null = null;
  private openPanel: FilePanelTicket | null = null;
  private opened: OpenedPdf | null = null;
  private renderTask: RenderTask | null = null;
  private renderToken = 0;
  private thumbToken = 0;
  private closed = false;
  /** 每页的文本条目（1 倍缩放、未旋转），查找统计与命中页导航用它。 */
  private pageItems: readonly (readonly PdfTextItem[])[] = [];
  /** 上一次渲染的页码：翻页后回到页顶，缩放重渲染不滚动。 */
  private lastPage = 0;
  /** 命中页列表里的当前位置。 */
  private searchAt = 0;
  private readonly query = signal('');
  private readonly viewportSize = signal<PreviewSize | null>(null);
  private readonly imageSize = signal<PreviewSize | null>(null);
  private readonly pdfSize = signal<{ readonly number: number; readonly size: PreviewSize } | null>(null);
  private readonly renderedPdf = signal<RenderedPage | null>(null);
  private readonly zoom = signal<number | 'fit'>('fit');

  private readonly documentSize = computed(() => {
    if (this.view().kind === 'image') return this.imageSize();
    const pdf = this.pdfSize();
    return pdf?.number === this.page() ? pdf.size : null;
  });
  private readonly rotatedSize = computed(() => {
    const size = this.documentSize();
    return size && rotatePreviewSize(size, this.rotation());
  });
  protected readonly i18n = usePreviewI18n();
  protected readonly actions = inject(ContentActions);
  protected readonly content = computed<PrintableContent | null>(() => {
    const view = this.view();
    if (view.kind === 'image') return { title: this.name, paragraphs: [], image: { url: view.url, alt: this.name } };
    if (view.kind === 'pdf') return { title: this.name, paragraphs: this.pdfText() ? [this.pdfText()] : [] };
    return null;
  });

  protected readonly name = ((): string => {
    const file = this.win.options.file;
    return (typeof file === 'string' ? file : file?.name) || this.i18n.t('apps.preview.name');
  })();
  protected readonly view = signal<PreviewView>({ kind: 'loading' });
  protected readonly canTransform = computed(() => this.view().kind === 'pdf' || this.view().kind === 'image');
  protected readonly frameSize = signal('');
  protected readonly finding = signal(false);
  protected readonly thumbnails = signal(true);
  protected readonly page = signal(1);
  protected readonly pageCount = signal(0);
  protected readonly pdfText = signal('');
  protected readonly rotation = signal(0);
  /** 页码跳转输入框是否展开。 */
  protected readonly paging = signal(false);
  protected readonly search = signal<PdfSearchResult | null>(null);
  protected readonly spans = signal<readonly PdfLayerSpan[]>([]);
  protected readonly pageNumbers = computed(() => Array.from({ length: this.pageCount() }, (_, index) => index + 1));
  protected readonly scale = computed(() => {
    const zoom = this.zoom();
    if (zoom !== 'fit') return zoom;
    const size = this.rotatedSize();
    const viewport = this.viewportSize();
    return size && viewport ? fitPreviewScale(size, viewport, this.view().kind === 'pdf' ? 2.5 : 1) : 1;
  });
  protected readonly displayImage = computed(() => {
    const image = this.imageSize();
    if (!image) return null;
    const scale = this.scale();
    const size = { width: image.width * scale, height: image.height * scale };
    return { size, frame: rotatePreviewSize(size, this.rotation()) };
  });

  constructor() {
    const menus = inject(DesktopMenus);
    const destroyRef = inject(DestroyRef);
    this.win.setMenus(
      computed(() =>
        menus.standard('preview', {
          [this.i18n.t('shell.menu.sectionFile')]: [
            {
              id: 'n',
              label: this.i18n.t('shell.menu.newWindow'),
              key: '⌘N',
              run: () => this.wm.open('preview', { force: true })
            },
            { id: 'o', label: this.i18n.t('apps.preview.open'), key: '⌘O', run: () => void this.openFile() },
            { id: 'w', label: this.i18n.t('shell.menu.closeWindow'), key: '⌘W', run: () => this.wm.closeFront() },
            '-',
            {
              id: 'p',
              label: this.i18n.t('apps.preview.print'),
              key: '⌘P',
              disabled: !this.content(),
              run: () => {
                const content = this.content();
                if (content) void this.actions.print(content);
              }
            }
          ],
          [this.i18n.t('shell.menu.sectionView')]: [
            { id: 'f', label: this.i18n.t('shell.menu.enterFullScreen'), key: '⌃⌘F', run: () => this.wm.zoomFront() },
            { id: 't', label: this.i18n.t('shell.menu.showToolbar'), key: '⌥⌘T', checked: true },
            '-',
            ...this.sidebarCommands(),
            '-',
            {
              id: 'zi',
              label: this.i18n.t('apps.preview.zoomIn'),
              key: '⌘+',
              disabled: !this.canTransform(),
              run: () => this.changeZoom(1.25)
            },
            {
              id: 'zo',
              label: this.i18n.t('apps.preview.zoomOut'),
              key: '⌘-',
              disabled: !this.canTransform(),
              run: () => this.changeZoom(0.8)
            },
            {
              id: 'as',
              label: this.i18n.t('apps.preview.actualSize'),
              key: '⌘0',
              disabled: !this.canTransform(),
              run: () => this.actualSize()
            },
            {
              id: 'fit',
              label: this.i18n.t('apps.preview.zoomToFit'),
              key: '⌘9',
              disabled: !this.canTransform(),
              run: () => this.zoom.set('fit')
            },
            '-',
            {
              id: 'pp',
              label: this.i18n.t('apps.preview.previousPage'),
              disabled: this.page() <= 1,
              run: () => this.prevPage()
            },
            {
              id: 'np',
              label: this.i18n.t('apps.preview.nextPage'),
              disabled: this.page() >= this.pageCount(),
              run: () => this.nextPage()
            },
            {
              id: 'gp',
              label: this.i18n.t('apps.preview.goToPageTitle'),
              disabled: this.view().kind !== 'pdf',
              run: () => this.startPaging()
            },
            '-',
            {
              id: 'rl',
              label: this.i18n.t('apps.preview.rotateLeft'),
              key: '⌘L',
              disabled: !this.canTransform(),
              run: () => this.rotateBy(-90)
            },
            {
              id: 'rr',
              label: this.i18n.t('apps.preview.rotateRight'),
              key: '⌘R',
              disabled: !this.canTransform(),
              run: () => this.rotateBy(90)
            }
          ],
          [this.i18n.t('shell.menu.sectionEdit')]: [
            {
              id: 'find',
              label: this.i18n.t('apps.preview.search'),
              key: '⌘F',
              disabled: this.view().kind !== 'pdf',
              run: () => this.showFind()
            }
          ]
        })
      )
    );
    const close = (): void => {
      if (this.closed) return;
      this.closed = true;
      this.openPanel?.close();
      this.renderTask?.cancel();
      this.releaseVideo();
      void this.opened?.destroy();
    };
    this.win.beforeClose.subscribe(close);
    destroyRef.onDestroy(close);
    afterRenderEffect({ read: cleanup => this.observeViewport(cleanup) });
    afterRenderEffect(() => {
      const doc = this.opened;
      if (this.view().kind === 'pdf' && doc) void this.measurePage(doc, this.page());
    });
    afterRenderEffect(() => {
      const canvas = this.pdfCanvas()?.nativeElement;
      const box = this.viewport()?.nativeElement;
      const size = this.rotatedSize();
      if (!canvas || !box || !size || !this.viewportSize()) return;
      void this.renderInto(canvas, box, size, { number: this.page(), scale: this.scale(), rotation: this.rotation() });
    });
    afterRenderEffect(() => {
      const page = this.renderedPdf();
      const query = this.query();
      if (page && query) void this.renderLayer(page, query);
      else this.spans.set([]);
    });
    afterRenderEffect(() => {
      const canvases = this.thumbs().map(ref => ref.nativeElement);
      if (canvases.length) void this.renderThumbs(canvases);
    });
    afterRenderEffect({
      write: () => {
        if (this.thumbnails())
          this.thumbs()[this.page() - 1]?.nativeElement.parentElement?.scrollIntoView({ block: 'nearest' });
      }
    });
    void this.load();
  }

  protected openSidebarMenu(anchor: HTMLElement, event: MouseEvent): void {
    this.popover.menuUnder(anchor, this.sidebarCommands(), {
      keyboard: event.detail === 0,
      label: this.i18n.t('apps.preview.sidebarOptions')
    });
  }

  protected async openFile(): Promise<void> {
    if (this.openPanel) return;
    this.openPanel = this.panels.show({
      mode: 'open',
      app: this.win.app,
      accept: OPEN_TYPES,
      maxBytes: MAX_PREVIEW_BYTES,
      suggestedName: '',
      nameLength: 255,
      initialDir: this.win.options.node?.path?.slice(0, -1)
    });
    const result = await this.openPanel.result;
    this.openPanel = null;
    if (this.closed || result?.kind !== 'open') return;
    const node = this.fs.nodeAt(result.path);
    if (node?.kind !== 'file') return;
    const opened = this.wm.open('preview', { force: true, node, file: node.name });
    if (!opened) return;
    this.fs.noteOpened(result.path);
    if (this.view().kind === 'empty') this.wm.close(this.win.id);
  }

  protected openShare(anchor: HTMLElement, event: MouseEvent): void {
    const content = this.content();
    const disabled = !content || this.actions.busy();
    this.popover.menuUnder(
      anchor,
      [
        {
          id: 'm',
          label: this.i18n.t('apps.preview.mailDraft'),
          icon: 'g-compose',
          disabled: !content,
          run: () => content && this.mail.compose(this.name, '', printableText(content))
        },
        {
          id: 'g',
          label: this.i18n.t('apps.preview.openMessages'),
          icon: 'g-facetime',
          run: () => this.wm.open('messages')
        },
        '-',
        {
          id: 'c',
          label: this.i18n.t(this.view().kind === 'pdf' ? 'apps.preview.copyText' : 'apps.preview.copyFileName'),
          disabled,
          run: () => content && this.actions.copy(this.view().kind === 'pdf' ? printableText(content) : this.name)
        },
        {
          id: 'p',
          label: this.i18n.t('apps.preview.print'),
          disabled,
          run: () => content && this.actions.print(content)
        }
      ],
      { keyboard: event.detail === 0, label: this.i18n.t('apps.preview.sharingAria') }
    );
  }

  protected showFind(): void {
    this.finding.set(true);
    this.focusAfterRender(() => this.field()?.nativeElement);
  }

  protected closeFind(): void {
    this.finding.set(false);
    this.query.set('');
    this.search.set(null);
    this.searchAt = 0;
    this.findButton()?.nativeElement.focus();
  }

  protected find(value: string): void {
    const text = value.trim().toLowerCase();
    this.searchAt = 0;
    if (text.length < 2) {
      this.query.set('');
      this.search.set(null);
      return;
    }
    this.query.set(text);
    if (!this.pageItems.length) return;
    const result = searchPdf(this.pageItems, text);
    if (!result.total) {
      this.search.set(null);
      this.toast.show('apps.preview.notFound');
      return;
    }
    this.search.set(result);
    this.page.set(result.pages[0]);
    this.toast.show('apps.preview.matchesOnPages', {
      total: result.total,
      matches: this.i18n.t(result.total === 1 ? 'apps.preview.matchWordOne' : 'apps.preview.matchWordMany'),
      pages: result.pages.length,
      pageWord: this.i18n.t(result.pages.length === 1 ? 'apps.preview.pageWordOne' : 'apps.preview.pageWordMany')
    });
  }

  /** 查找框里回车跳到下一处命中的页；Shift+回车回到上一处。 */
  protected stepMatch(delta: 1 | -1): void {
    const result = this.search();
    if (!result?.pages.length) return;
    this.searchAt = (this.searchAt + delta + result.pages.length) % result.pages.length;
    this.page.set(result.pages[this.searchAt]);
  }

  /** 模板绑定用：`$event` 在 Angular 模板类型检查里是 `Event`，这里收窄成 `KeyboardEvent` 再读 `shiftKey`。 */
  protected stepMatchDirection(event: Event): void {
    this.stepMatch((event as KeyboardEvent).shiftKey ? -1 : 1);
  }

  /** 方向键与 PageUp/PageDown 翻页；仅前台窗口、没有弹出菜单、焦点不在输入框里时生效。 */
  protected pageKeys(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.view().kind !== 'pdf') return;
    if (this.wm.front() !== this.win) return;
    if (this.popover.isOpen()) return;
    const target = event.target as HTMLElement | null;
    if (target && /input|textarea/i.test(target.tagName)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      this.nextPage();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      this.prevPage();
    }
  }

  protected videoLoaded(movie: HTMLVideoElement): void {
    if (!movie.videoWidth || !movie.videoHeight) return this.videoFailed();
    this.frameSize.set(`${movie.videoWidth} × ${movie.videoHeight}`);
  }

  protected videoFailed(): void {
    this.releaseVideo();
    this.view.set({ kind: 'failed', reason: this.i18n.t('error.preview.videoDecode') });
  }

  protected imageFailed(): void {
    this.view.set({ kind: 'failed', reason: this.i18n.t('error.preview.imageDecode') });
  }

  protected imageLoaded(image: HTMLImageElement): void {
    this.imageSize.set({ width: image.naturalWidth, height: image.naturalHeight });
  }

  protected prevPage(): void {
    if (this.page() > 1) this.page.update(number => number - 1);
  }

  protected nextPage(): void {
    if (this.page() < this.pageCount()) this.page.update(number => number + 1);
  }

  protected changeZoom(factor: number): void {
    this.zoom.set(clamp(this.scale() * factor, 0.01, 4));
  }

  protected actualSize(): void {
    this.zoom.set(1);
  }

  protected rotateBy(delta: -90 | 90): void {
    this.rotation.update(value => (value + delta + 360) % 360);
  }

  protected startPaging(): void {
    this.paging.set(true);
    this.focusAfterRender(() => this.pageInput()?.nativeElement);
  }

  protected jumpPage(value: string): void {
    const number = Number.parseInt(value, 10);
    if (Number.isFinite(number)) this.page.set(clamp(number, 1, this.pageCount()));
    this.finishPaging();
  }

  protected finishPaging(): void {
    this.paging.set(false);
    this.focusAfterRender(() => this.pageButton()?.nativeElement);
  }

  private sidebarCommands() {
    return [
      {
        id: 'hide',
        label: this.i18n.t('apps.preview.hideSidebar'),
        key: '⌥⌘1',
        checked: !this.thumbnails(),
        disabled: this.view().kind !== 'pdf',
        run: () => this.thumbnails.set(false)
      },
      {
        id: 'thumbs',
        label: this.i18n.t('apps.preview.thumbnails'),
        key: '⌥⌘2',
        checked: this.thumbnails(),
        disabled: this.view().kind !== 'pdf',
        run: () => this.thumbnails.set(true)
      }
    ];
  }

  private focusAfterRender(element: () => HTMLElement | undefined): void {
    afterNextRender({ write: () => element()?.focus() }, { injector: this.injector });
  }

  private observeViewport(cleanup: (fn: () => void) => void): void {
    const viewport = this.viewport()?.nativeElement;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      const height = Math.floor(entry.contentRect.height);
      const previous = this.viewportSize();
      if (width > 0 && height > 0 && (previous?.width !== width || previous.height !== height)) {
        this.viewportSize.set({ width, height });
      }
    });
    observer.observe(viewport);
    cleanup(() => observer.disconnect());
  }

  /** 图片显示文件本身（由 storage 插件读出的字节）；PDF 交给 pdf.js；读不了的说明原因。 */
  private async load(): Promise<void> {
    const extension = extensionOf(this.name);
    const path = this.win.options.node?.path;
    if (!path) {
      this.view.set(
        this.win.options.file ? { kind: 'failed', reason: this.i18n.t('error.preview.notOnHd') } : { kind: 'empty' }
      );
      return;
    }
    if ((this.fs.nodeAt(path)?.bytes ?? 0) > MAX_PREVIEW_BYTES) {
      this.view.set({ kind: 'failed', reason: this.i18n.t('apps.preview.tooLarge', { name: this.name }) });
      return;
    }
    try {
      const bytes = await this.fs.read(path);
      if (this.closed) return;
      if (extension === 'pdf') await this.loadPdf(bytes);
      else this.view.set(this.describe(extension, bytes));
    } catch (error) {
      this.view.set({ kind: 'failed', reason: describeDiskError(error) });
    }
  }

  private async loadPdf(bytes: Uint8Array): Promise<void> {
    try {
      const doc = await openPdf(bytes);
      if (this.closed) {
        void doc.destroy();
        return;
      }
      this.opened = doc;
      this.pageCount.set(doc.pageCount);
      this.page.set(1);
      /* 分享与打印用的全篇文本先提取完再显示 PDF（复制/打印不能拿到半截文本）；查找用的带位置文本后台提取。 */
      this.pdfText.set(await this.collectText(doc));
      this.view.set({ kind: 'pdf' });
      void this.collectItems(doc);
    } catch {
      if (!this.closed) this.view.set({ kind: 'failed', reason: this.i18n.t('error.preview.pdfRead') });
    }
  }

  /** 全篇文本按页拼起来，分享与打印用它（不是页面截图）。 */
  private async collectText(doc: OpenedPdf): Promise<string> {
    const pages: string[] = [];
    for (let number = 1; number <= doc.pageCount; number++) {
      const text = await doc.textOf(number);
      if (text) pages.push(text);
    }
    return pages.join('\n');
  }

  /** 每页带位置的文本条目在后台提取，查找定位用它。 */
  private async collectItems(doc: OpenedPdf): Promise<void> {
    const pages: (readonly PdfTextItem[])[] = [];
    try {
      for (let number = 1; number <= doc.pageCount && !this.closed; number++)
        pages.push(await doc.textItemsOf(number, 1));
    } catch {
      if (!this.closed) this.toast.show('apps.preview.searchFailed');
      return;
    }
    if (this.closed) return;
    this.pageItems = pages;
    if (this.query()) this.find(this.query());
  }

  private async measurePage(doc: OpenedPdf, number: number): Promise<void> {
    try {
      const size = await doc.pageSize(number, 1);
      if (!this.closed && number === this.page()) this.pdfSize.set({ number, size });
    } catch {
      if (!this.closed && number === this.page()) this.pdfRenderFailed();
    }
  }

  private async renderInto(
    canvas: HTMLCanvasElement,
    box: HTMLElement,
    size: PreviewSize,
    page: RenderedPage
  ): Promise<void> {
    const doc = this.opened;
    if (!doc) return;
    const { number, scale, rotation } = page;
    const token = ++this.renderToken;
    this.renderTask?.cancel();
    this.renderTask = null;
    this.renderedPdf.set(null);
    try {
      const dpr = devicePixelRatio || 1;
      canvas.width = Math.round(size.width * scale * dpr);
      canvas.height = Math.round(size.height * scale * dpr);
      canvas.style.width = `${Math.round(size.width * scale)}px`;
      canvas.style.height = `${Math.round(size.height * scale)}px`;
      const task = await doc.renderPage(number, canvas, scale, rotation);
      if (token !== this.renderToken || this.closed) {
        task.cancel();
        return;
      }
      this.renderTask = task;
      await task.promise;
      if (token !== this.renderToken || this.closed) return;
      if (this.lastPage !== number) {
        this.lastPage = number;
        box.scrollTo({ top: 0 });
      }
      this.renderedPdf.set(page);
    } catch (error) {
      if (token === this.renderToken && !this.closed && !(error instanceof RenderingCancelledException))
        this.pdfRenderFailed();
    }
  }

  private pdfRenderFailed(): void {
    this.view.set({ kind: 'failed', reason: this.i18n.t('error.preview.pdfRender') });
  }

  private async renderLayer(page: RenderedPage, query: string): Promise<void> {
    const doc = this.opened;
    if (!doc) return;
    const current = () => !this.closed && this.renderedPdf() === page && this.query() === query;
    try {
      const items = await doc.textItemsOf(page.number, page.scale, page.rotation);
      if (!current()) return;
      const hits = findPageHits(items, query);
      this.spans.set(hits.length ? layerSpans(items, hits) : []);
    } catch {
      if (current()) this.spans.set([]);
    }
  }

  /** 侧栏逐页小画布：按 72px 宽依次渲染，新一轮变化到来就放弃旧任务。 */
  private async renderThumbs(canvases: readonly HTMLCanvasElement[]): Promise<void> {
    const doc = this.opened;
    if (!doc) return;
    const token = ++this.thumbToken;
    for (let index = 0; index < canvases.length; index++) {
      if (token !== this.thumbToken || this.closed) return;
      const canvas = canvases[index];
      try {
        const size = await doc.pageSize(index + 1, 1);
        if (token !== this.thumbToken) return;
        const scale = THUMB_WIDTH / size.width;
        const dpr = devicePixelRatio || 1;
        canvas.width = Math.round(size.width * scale * dpr);
        canvas.height = Math.round(size.height * scale * dpr);
        canvas.style.width = `${THUMB_WIDTH}px`;
        canvas.style.height = `${Math.round(size.height * scale)}px`;
        const task = await doc.renderPage(index + 1, canvas, scale);
        if (token !== this.thumbToken) {
          task.cancel();
          return;
        }
        await task.promise;
      } catch {
        /* 缩略图失败不挡正文，继续下一页。 */
      }
    }
  }

  private releaseVideo(): void {
    if (!this.videoUrl) return;
    this.movie()?.nativeElement.pause();
    URL.revokeObjectURL(this.videoUrl);
    this.videoUrl = null;
  }

  private describe(extension: string, bytes: Uint8Array): PreviewView {
    const mime = mimeTypeOf(this.name);
    if (mime.startsWith('video/')) {
      this.videoUrl = URL.createObjectURL(new Blob([bytes.slice()], { type: mime }));
      return { kind: 'video', url: this.videoUrl };
    }
    const type = IMAGE_TYPES[extension];
    if (type) return { kind: 'image', url: imageDataUrl(bytes, type) };
    return {
      kind: 'failed',
      reason: this.i18n.t('error.preview.cannotOpenKind', {
        kind: diskKindLabel(this.i18n.t, fileKind(this.name).kind)
      })
    };
  }
}
