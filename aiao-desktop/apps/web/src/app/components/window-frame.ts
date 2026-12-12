import { useI18n } from '@aiao/rxdb-i18n-angular';
import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  OnDestroy,
  OnInit,
  Renderer2,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  untracked
} from '@angular/core';

import { Preferences } from '../data/preferences';
import { windowAriaHidden } from '../services/aria';
import { appDisplayName } from '../services/desktop-app-name';
import { DesktopWindow, WindowBox, WindowFrameHandle } from '../services/desktop-window';
import { DockState } from '../services/dock-state';
import { SystemState } from '../services/system-state';
import { placeOnScreen } from '../services/window-layout-model';
import { WindowManager } from '../services/window-manager';
import { clamp, lerp } from '../shared/format';
import { WindowStatus } from './window-status';

type ResizeEdge = 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se';

const EDGES: readonly ResizeEdge[] = ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'];
const CURSORS: Readonly<Record<ResizeEdge, string>> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize'
};
/** 开窗弹出动画的时长（与样式表里 `.win.opening` 一致）。 */
const OPENING_MS = 320;
/** 打开窗口时窗口比视口窄、矮的余量（与 `WindowManager.open` 一致）：最小尺寸也以此为上限。 */
const OPEN_WIDTH_MARGIN = 60;
const OPEN_HEIGHT_MARGIN = 90;

const roundBox = (box: WindowBox): WindowBox => ({
  left: Math.round(box.left),
  top: Math.round(box.top),
  width: Math.round(box.width),
  height: Math.round(box.height)
});

/** 双击标题栏的动作（macOS「桌面与程序坞」设置，偏好键 {@link TITLE_DOUBLE_CLICK_KEY}）。 */
export type TitleDoubleClickAction = 'zoom' | 'minimize' | 'none';
/** 「双击标题栏」偏好键；系统设置面板由 impl:settings 按 plain() 模式注册。 */
export const TITLE_DOUBLE_CLICK_KEY = 'window:doubleClickTitle';
/** 收窄「双击标题栏」偏好值的守卫。 */
export const isTitleDoubleClickAction = (value: unknown): value is TitleDoubleClickAction =>
  value === 'zoom' || value === 'minimize' || value === 'none';

/** 标题栏里这些元素自己处理指针，不触发拖动与双击缩放。 */
const NO_DRAG = 'button,input,.tl,.seg,.sfield,[data-nodrag]';
const TITLE_TAP_MS = 350;
const TITLE_TAP_SLOP = 8;
const TITLE_DOUBLE_TAP_DISTANCE = 24;

const isTitleTarget = (target: EventTarget | null): boolean =>
  target instanceof Element && !!target.closest('[data-drag]') && !target.closest(NO_DRAG);

const pointerDistance = (a: PointerEvent, b: PointerEvent): number =>
  Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);

/**
 * 一个窗口的外框：宿主元素即 `.win`。拖动、缩放把手、缩放到全屏的补间与
 * 「神灯」最小化动画都在这里；内容由应用组件提供。
 *
 * 无障碍（ADESK-US-108）：窗口是 `role="dialog"`（非模态），名称是窗口标题、标题变了名称跟着变；
 * 后台和最小化窗口用 `aria-hidden` 隐藏，保留点按或 Tab 激活后台窗口的能力。关闭动画期间用 `inert` 禁止焦点进入。
 * 窗口自己有 `tabindex="-1"`：打开、从 Dock 还原、⌘` 切换到它时，键盘焦点回到它里面上次的元素，没有就落在窗口本身，
 * 读屏念出「标题，对话框」。用 Tab 走进后台窗口的内容时窗口随之成为前台，焦点与前台窗口始终同步。
 */
@Component({
  selector: 'app-window-frame',
  imports: [NgComponentOutlet],
  host: {
    class: 'win',
    role: 'dialog',
    tabindex: '-1',
    '[inert]': 'win().closing()',
    '[attr.aria-hidden]': 'ariaHidden() ? "true" : null',
    '[attr.aria-label]': 'win().title() === win().app.name ? appName(win().app) : win().title()',
    '[attr.id]': 'win().id',
    '[attr.data-app]': 'win().appId',
    '[class.opening]': 'win().opening()',
    '[class.closing]': 'win().closing()',
    '[class.front]': 'focused()',
    '[class.viewport-fullscreen]': 'win().fullscreenMode() === "viewport"',
    '[style.z-index]': 'win().zIndex() || 1',
    '(focusin)': 'focusEntered($event)',
    '(pointerdown)': 'startDrag($event)',
    '(dblclick)': 'titleDoubleClick($event)'
  },
  template: `
    @if (win().content(); as content) {
      <ng-container *ngComponentOutlet="content; injector: contentInjector()" />
    } @else {
      <ng-container *ngComponentOutlet="status; injector: contentInjector()" />
    }
    @for (edge of edges; track edge) {
      <div
        class="rz rz-{{ edge }}"
        [attr.data-rz]="edge"
        (pointerdown)="startResize($event, edge)"
        aria-hidden="true"
      ></div>
    }
  `
})
export class WindowFrame implements OnDestroy, OnInit, WindowFrameHandle {
  private readonly wm = inject(WindowManager);
  private readonly dock = inject(DockState);
  private readonly system = inject(SystemState);
  private readonly preferences = inject(Preferences);
  private readonly renderer = inject(Renderer2);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private prev: WindowBox | null = null;
  private genie: Animation | null = null;
  private zoomAnimation = 0;
  private titlePointer: AbortController | null = null;
  private lastPointerType = '';
  private lastTitleTap: PointerEvent | null = null;
  private readonly reserveBottomDock = computed(
    () => !this.system.dockAutoHide() && this.system.dockPosition() === 'bottom'
  );
  /** 窗口里上次拿过键盘焦点的元素：回到这个窗口时焦点交还给它。 */
  private lastFocus: HTMLElement | null = null;
  protected readonly edges = EDGES;
  protected readonly status = WindowStatus;
  protected readonly i18n = useI18n();
  protected readonly appName = appDisplayName.bind(null, this.i18n);
  protected readonly focused = computed(() => this.wm.focused() === this.win());
  protected readonly ariaHidden = computed(() =>
    windowAriaHidden({ focused: this.focused(), minimized: this.win().minimized(), closing: this.win().closing() })
  );
  protected readonly contentInjector = computed(() =>
    Injector.create({
      providers: [{ provide: DesktopWindow, useValue: this.win() }, ...(this.win().app.windowProviders?.() ?? [])],
      parent: this.injector
    })
  );
  /** 双击标题栏的动作；偏好里没有或值不合法时按 macOS 默认 Zoom。 */
  protected readonly titleDoubleClickAction = computed(
    () => this.preferences.get(TITLE_DOUBLE_CLICK_KEY, isTitleDoubleClickAction) ?? 'zoom'
  );

  readonly win = input.required<DesktopWindow>();

  constructor() {
    /* 捕获阶段聚焦：内部按钮弹出的菜单要落在已经抬到最前的窗口上。 */
    this.host.addEventListener('pointerdown', event => this.focusOnPress(event), true);
    /* 用户新开的前台窗口：键盘焦点进到窗口里（应用组件随后自己要焦点，比如终端，则由它覆盖）；
       桌面启动期间建出的窗口是 quiet 的，不抢焦点。 */
    afterNextRender(() => {
      if (this.focused() && !this.win().quiet) this.focusContent();
    });
    afterRenderEffect({
      earlyRead: () => {
        const reserveBottomDock = this.reserveBottomDock();
        const win = this.win();
        return !win.fullscreen() && untracked(win.zoomed) ? this.wm.zoomBox(reserveBottomDock) : null;
      },
      write: box => {
        const bounds = box();
        if (!bounds) return;
        cancelAnimationFrame(this.zoomAnimation);
        this.setBox(bounds);
      }
    });
  }

  ngOnInit(): void {
    const win = this.win();
    win.frame = this;
    this.setBox(win.initialBox);
    /* 全屏进出（绿键、浏览器 Esc）经 fullscreenchange 回报窗口状态，桌面据此隐藏菜单栏与 Dock。 */
    this.host.ownerDocument.addEventListener('fullscreenchange', this.onFullscreenChange);
    /* 刷新后恢复出来的窗口（ADESK-US-104）带着缩放 / 最小化状态来，不放动画，直接就位。 */
    if (win.zoomed()) this.applyRestoredZoom();
    if (win.minimized()) this.applyRestoredMinimize();
  }

  ngOnDestroy(): void {
    this.titlePointer?.abort();
    this.host.ownerDocument.removeEventListener('fullscreenchange', this.onFullscreenChange);
    cancelAnimationFrame(this.zoomAnimation);
  }

  focusContent(): void {
    const last = this.lastFocus;
    const target = last?.isConnected && this.host.contains(last) && last.getClientRects().length > 0 ? last : this.host;
    target.focus({ preventScroll: true });
  }

  holdsFocus(): boolean {
    const active = this.host.ownerDocument.activeElement;
    if (active && this.host.contains(active)) return true;
    return this.focused() && (!active || active === this.host.ownerDocument.body);
  }

  minimize(): void {
    const win = this.win();
    if (win.minimized() || win.busy) return;
    /* 全屏空间里的窗口先退出全屏再收起（浏览器只允许一个全屏元素；退出后菜单栏与 Dock 回来）。 */
    if (win.fullscreen()) this.wm.exitFullscreen();
    const hadFocus = this.holdsFocus();
    win.busy = true;
    win.minimized.set(true);
    this.wm.handOffFocus(win, hadFocus);
    const rect = this.host.getBoundingClientRect();
    const target = this.dock.rectFor(win.appId);
    const tx = target.x - (rect.left + rect.width / 2);
    const ty = target.y - (rect.top + rect.height / 2);
    const sx = (target.w * 0.82) / rect.width;
    const sy = (target.h * 0.82) / rect.height;
    this.renderer.addClass(this.host, 'mini');
    /* [MINFX]：系统偏好「最小化效果」——scale 直线缩放进 Dock，genie（默认）神灯吸进 Dock。 */
    const animation =
      this.system.minimizeEffect() === 'scale' ? this.scaleToDock(tx, ty, sx, sy) : this.genieToDock(tx, ty, sx, sy);
    animation.onfinish = () => {
      this.host.style.visibility = 'hidden';
      win.hidden.set(true);
      win.busy = false;
    };
    this.genie = animation;
  }

  restore(): void {
    const win = this.win();
    if (!win.minimized()) return;
    win.busy = true;
    win.minimized.set(false);
    win.hidden.set(false);
    this.host.style.visibility = '';
    this.wm.raise(win);
    const animation = this.genie;
    if (!animation) {
      /* 刷新后恢复成最小化的窗口没有神灯动画可倒放：用开窗的弹出动画代替。 */
      win.opening.set(true);
      setTimeout(() => win.opening.set(false), OPENING_MS);
      this.finishRestore();
      return;
    }
    animation.onfinish = null;
    /* 隐藏过的图层要重新光栅化：先在 Dock 里缩着等两帧，再倒放。 */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (win.minimized() || this.genie !== animation) return;
        animation.onfinish = () => this.finishRestore();
        animation.reverse();
      })
    );
  }

  toggleZoom(): void {
    const win = this.win();
    if (!win.zoomed()) {
      this.prev = this.currentBox();
      win.zoomed.set(true);
      this.renderer.addClass(this.host, 'zoomed');
      this.tween(this.wm.zoomBox(this.reserveBottomDock()));
      return;
    }
    win.zoomed.set(false);
    const prev = this.prev ?? this.currentBox();
    this.tween(prev, () => {
      this.renderer.removeClass(this.host, 'zoomed');
      this.commitBox();
    });
  }

  keepOnScreen(): void {
    if (this.win().fullscreen()) return; /* 全屏几何由浏览器接管。 */
    if (this.win().zoomed()) {
      cancelAnimationFrame(this.zoomAnimation);
      this.setBox(this.wm.zoomBox(this.reserveBottomDock()));
      return;
    }
    const placed = placeOnScreen(this.measure(), { width: innerWidth, height: innerHeight }, this.wm.menubarHeight());
    this.host.style.left = `${placed.left}px`;
    this.host.style.top = `${placed.top}px`;
    this.commitBox();
  }

  /** 先请求浏览器全屏。接口不可用或拒绝请求时，使用页面内全屏。 */
  requestFullscreen(): void {
    const win = this.win();
    if (!this.host.ownerDocument.fullscreenEnabled || typeof this.host.requestFullscreen !== 'function') {
      this.wm.enterViewportFullscreen(win);
      return;
    }
    void this.host.requestFullscreen().catch(() => this.wm.enterViewportFullscreen(win));
  }

  /** 记住窗口里最近拿到焦点的元素；用 Tab 走进后台窗口时，窗口随之成为前台（鼠标按下已在捕获阶段处理）。 */
  protected focusEntered(event: FocusEvent): void {
    if (event.target !== this.host) this.lastFocus = event.target as HTMLElement;
    if (this.wm.tabbing && !this.focused()) this.wm.focus(this.win().id, { dom: false });
  }

  protected startDrag(event: PointerEvent): void {
    this.lastPointerType = event.pointerType;
    const touch = event.pointerType === 'touch';
    const title = event.button === 0 && isTitleTarget(event.target) && !this.win().fullscreen();
    if (!title || !touch || !event.isPrimary) this.lastTitleTap = null;
    if (touch && !event.isPrimary) this.titlePointer?.abort();
    if (!title || (touch && !event.isPrimary)) return;
    const draggable = !this.win().zoomed();
    if (draggable || touch) this.trackTitlePointer(event, draggable);
  }

  protected titleDoubleClick(event: MouseEvent): void {
    if (this.lastPointerType === 'touch' || !isTitleTarget(event.target)) return;
    this.applyTitleDoubleClick();
  }

  protected startResize(event: PointerEvent, edge: ResizeEdge): void {
    if (event.button !== 0) return;
    const win = this.win();
    if (win.fullscreen()) return; /* 全屏几何由浏览器接管，macOS 全屏里也不能缩放。 */
    if (win.zoomed()) {
      cancelAnimationFrame(this.zoomAnimation);
      win.zoomed.set(false);
      this.renderer.removeClass(this.host, 'zoomed');
    }
    const start = { x: event.clientX, y: event.clientY, ...this.measure() };
    const mb = this.wm.menubarHeight();
    /* 窄屏上应用声明的最小尺寸可能比视口还大：缩放不能把窗口撑出屏幕，最小尺寸以视口为上限。 */
    const minWidth = Math.min(win.minWidth, innerWidth - OPEN_WIDTH_MARGIN);
    const minHeight = Math.min(win.minHeight, innerHeight - mb - OPEN_HEIGHT_MARGIN);
    this.renderer.addClass(this.host, 'rsz');
    document.body.style.cursor = CURSORS[edge];
    const move = (ev: PointerEvent): void => {
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      let { left, top, width, height } = start;
      if (edge.includes('e')) width = Math.max(minWidth, start.width + dx);
      if (edge.includes('s')) height = Math.max(minHeight, start.height + dy);
      if (edge.includes('w')) {
        width = Math.max(minWidth, start.width - dx);
        left = start.left + (start.width - width);
      }
      if (edge.includes('n')) {
        height = Math.max(minHeight, start.height - dy);
        top = start.top + (start.height - height);
        if (top < mb) {
          height -= mb - top;
          top = mb;
        }
      }
      this.setBox({ left, top, width, height });
    };
    const up = (): void => {
      removeEventListener('pointermove', move, true);
      removeEventListener('pointerup', up, true);
      this.renderer.removeClass(this.host, 'rsz');
      document.body.style.cursor = '';
      this.commitBox();
      win.afterResize.next();
    };
    addEventListener('pointermove', move, true);
    addEventListener('pointerup', up, true);
  }

  /**
   * 捕获阶段聚焦：内部按钮弹出的菜单要落在已经抬到最前的窗口上。
   * ⌘+按下例外（macOS 的 ⌘ 拖动）：只移动窗口、不把它置前，松手的 commitBox 也不改层级。
   */
  private focusOnPress(event: PointerEvent): void {
    if (event.metaKey) return;
    if (!(event.target as Element).closest('.tl')) this.wm.focus(this.win().id, { dom: false });
  }

  /** 全屏进出（绿键、浏览器 Esc）由 fullscreenchange 回报：窗口与桌面（hasFullscreen）的状态跟着变。 */
  private onFullscreenChange = (): void => {
    const win = this.win();
    if (this.host.ownerDocument.fullscreenElement === this.host) {
      this.wm.exitViewportFullscreen();
      win.fullscreenMode.set('native');
    } else if (win.fullscreenMode() === 'native') {
      win.fullscreenMode.set(null);
    }
  };

  private finishRestore(): void {
    this.renderer.removeClass(this.host, 'mini');
    this.genie?.cancel();
    this.genie = null;
    this.win().busy = false;
    this.wm.focus(this.win().id);
  }

  private trackTitlePointer(event: PointerEvent, draggable: boolean): void {
    this.titlePointer?.abort();
    const controller = new AbortController();
    this.titlePointer = controller;
    const touch = event.pointerType === 'touch';
    const host = this.host;
    const start = { x: event.clientX, y: event.clientY, left: host.offsetLeft, top: host.offsetTop };
    const mb = this.wm.menubarHeight();
    const motion = { vx: 0, vy: 0, lx: start.x, ly: start.y, lt: performance.now(), moved: false };
    const place = (left: number, top: number): [number, number] => {
      const x = clamp(left, -host.offsetWidth + 90, innerWidth - 90);
      const y = clamp(top, mb, innerHeight - 34);
      host.style.left = `${x}px`;
      host.style.top = `${y}px`;
      return [x, y];
    };
    if (draggable) {
      this.renderer.addClass(host, 'drag');
      document.body.style.cursor = 'default';
      controller.signal.addEventListener('abort', () => this.renderer.removeClass(host, 'drag'), { once: true });
    }
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== event.pointerId) return;
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      const withinTap = touch ? Math.hypot(dx, dy) < TITLE_TAP_SLOP : Math.abs(dx) + Math.abs(dy) < 2;
      if (!motion.moved && withinTap) return;
      motion.moved = true;
      this.lastTitleTap = null;
      if (!draggable) return;
      const now = performance.now();
      const dt = Math.max(8, now - motion.lt);
      motion.vx = ((ev.clientX - motion.lx) / dt) * 16;
      motion.vy = ((ev.clientY - motion.ly) / dt) * 16;
      Object.assign(motion, { lx: ev.clientX, ly: ev.clientY, lt: now });
      place(start.left + dx, start.top + dy);
    };
    const finish = (ev: PointerEvent): void => {
      if (ev.pointerId !== event.pointerId) return;
      controller.abort();
      if (draggable) this.commitBox();
      if (ev.type === 'pointercancel') {
        this.lastTitleTap = null;
        return;
      }
      if (draggable && motion.moved && Math.hypot(motion.vx, motion.vy) >= 3) this.glide(motion.vx, motion.vy, place);
      if (touch && !motion.moved) this.tapTitle(event, ev);
    };
    const options = { capture: true, signal: controller.signal };
    addEventListener('pointermove', move, options);
    addEventListener('pointerup', finish, options);
    addEventListener('pointercancel', finish, options);
  }

  private tapTitle(start: PointerEvent, end: PointerEvent): void {
    const last = this.lastTitleTap;
    this.lastTitleTap = null;
    if (end.timeStamp - start.timeStamp > TITLE_TAP_MS || pointerDistance(start, end) >= TITLE_TAP_SLOP) return;
    if (
      last &&
      end.timeStamp - last.timeStamp <= TITLE_TAP_MS &&
      pointerDistance(last, end) <= TITLE_DOUBLE_TAP_DISTANCE
    ) {
      this.applyTitleDoubleClick();
      return;
    }
    this.lastTitleTap = end;
  }

  /** 鼠标双击和触摸双点共用「桌面与程序坞」偏好。 */
  private applyTitleDoubleClick(): void {
    const win = this.win();
    if (win.fullscreen()) return;
    const action = this.titleDoubleClickAction();
    if (action === 'minimize') this.wm.minimize(win.id);
    else if (action === 'zoom') this.wm.zoom(win.id);
  }

  /** 松手后一小段阻尼滑行，甩窗口才有物理感。 */
  private glide(vx: number, vy: number, place: (left: number, top: number) => [number, number]): void {
    let x = parseFloat(this.host.style.left);
    let y = parseFloat(this.host.style.top);
    const tick = (): void => {
      vx *= 0.86;
      vy *= 0.86;
      [x, y] = place(x + vx, y + vy);
      if (Math.hypot(vx, vy) > 0.4) requestAnimationFrame(tick);
      else this.commitBox();
    };
    requestAnimationFrame(tick);
  }

  private tween(to: WindowBox, done?: () => void): void {
    cancelAnimationFrame(this.zoomAnimation);
    const from = this.measure();
    const t0 = performance.now();
    const tick = (now: number): void => {
      const t = clamp((now - t0) / 300, 0, 1);
      const k = 1 - Math.pow(1 - t, 3.2);
      this.setBox({
        left: lerp(from.left, to.left, k),
        top: lerp(from.top, to.top, k),
        width: lerp(from.width, to.width, k),
        height: lerp(from.height, to.height, k)
      });
      if (t < 1) {
        this.zoomAnimation = requestAnimationFrame(tick);
        return;
      }
      this.zoomAnimation = 0;
      done?.();
    };
    this.zoomAnimation = requestAnimationFrame(tick);
  }

  /** 刷新后恢复成缩放状态：不放补间，直接铺满；取消缩放时回到缩放前的几何（即窗口的初始几何）。 */
  private applyRestoredZoom(): void {
    this.prev = this.win().initialBox;
    this.renderer.addClass(this.host, 'zoomed');
    this.setBox(this.wm.zoomBox(this.reserveBottomDock()));
  }

  /** 刷新后恢复成最小化状态：直接藏起来；从 Dock 还原时没有神灯动画可倒放（见 `restore`）。 */
  private applyRestoredMinimize(): void {
    this.renderer.addClass(this.host, 'mini');
    this.host.style.visibility = 'hidden';
  }

  /** 「缩放」最小化效果：直线缩小、位移到 Dock 图标的位置（系统偏好 minimizeEffect=scale）。 */
  private scaleToDock(tx: number, ty: number, sx: number, sy: number): Animation {
    return this.host.animate(
      [
        { transform: 'translate(0px,0px) scale(1,1)', opacity: 1, borderRadius: '11px' },
        { transform: `translate(${tx}px,${ty}px) scale(${sx},${sy})`, opacity: 0, borderRadius: '40px' }
      ],
      { duration: 260, easing: 'cubic-bezier(.42,.02,.58,1)', fill: 'forwards' }
    );
  }

  /** 「神灯」最小化效果（默认）：三段补间，clipPath 收腰模拟吸进 Dock。 */
  private genieToDock(tx: number, ty: number, sx: number, sy: number): Animation {
    return this.host.animate(
      [
        {
          transform: 'translate(0px,0px) scale(1,1)',
          clipPath: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',
          opacity: 1,
          borderRadius: '11px'
        },
        {
          transform: `translate(${tx * 0.5}px,${ty * 0.58}px) scale(${lerp(1, sx, 0.5)},${lerp(1, sy, 0.42)})`,
          clipPath: 'polygon(20% 0%,80% 0%,93% 100%,7% 100%)',
          opacity: 0.92,
          borderRadius: '22px',
          offset: 0.55
        },
        {
          transform: `translate(${tx}px,${ty}px) scale(${sx},${sy})`,
          clipPath: 'polygon(43% 0%,57% 0%,100% 100%,0% 100%)',
          opacity: 0.3,
          borderRadius: '40px'
        }
      ],
      { duration: 430, easing: 'cubic-bezier(.42,.02,.58,1)', fill: 'forwards' }
    );
  }

  /** 把窗口当前（缩放前）的几何交给窗口，窗口布局据此记录；几何没变时窗口那一侧不会通知。 */
  private commitBox(): void {
    const win = this.win();
    win.box.set(win.zoomed() ? roundBox(this.prev ?? this.currentBox()) : this.measure());
  }

  private measure(): WindowBox {
    const host = this.host;
    return { left: host.offsetLeft, top: host.offsetTop, width: host.offsetWidth, height: host.offsetHeight };
  }

  private currentBox(): WindowBox {
    const style = this.host.style;
    return {
      left: parseFloat(style.left),
      top: parseFloat(style.top),
      width: parseFloat(style.width),
      height: parseFloat(style.height)
    };
  }

  private setBox(box: WindowBox): void {
    Object.assign(this.host.style, {
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`
    });
  }
}
