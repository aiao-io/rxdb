import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, WritableSignal, computed, inject, output } from '@angular/core';

import { PopoverService } from '../../../services/popover';
import {
  AccentKey,
  Appearance,
  HighlightKey,
  ScrollbarPolicy,
  SidebarIconSize,
  SystemState
} from '../../../services/system-state';
import { ACCENTS, ACCENT_KEYS, ThemeService, accentHex } from '../../../services/theme';
import { Icon } from '../../../shared/icon';

const MULTICOLOUR = 'conic-gradient(from 210deg,#ff375f,#ff9f0a,#ffd60a,#30d158,#0a84ff,#bf5af2,#ff375f)';

/** 「跟随强调色」排在高亮色最前面，其余顺序与强调色一致。 */
const HIGHLIGHT_KEYS: readonly HighlightKey[] = ['accent', ...(ACCENT_KEYS.slice(1) as Exclude<AccentKey, 'multi'>[])];

const SIDEBAR_SIZES: Readonly<Record<SidebarIconSize, string>> = {
  small: 'shell.appearance.sidebarSmall',
  medium: 'shell.appearance.sidebarMedium',
  large: 'shell.appearance.sidebarLarge'
};
const SCROLLBAR_POLICIES: Readonly<Record<ScrollbarPolicy, string>> = {
  auto: 'shell.appearance.scrollAutomatically',
  scrolling: 'shell.appearance.scrollWhenScrolling',
  always: 'shell.appearance.scrollAlways'
};

/** 浅色、深色两张缩略图；自动那张是左浅右深的对半图，直接写在模板里。 */
const SWATCHES = [
  {
    mode: 'light',
    labelKey: 'settings.appearance.light',
    background: 'linear-gradient(160deg,#a8d8ea,#3a91b8)',
    bar: 'rgba(255,255,255,.62)',
    window: '#fff',
    dock: 'rgba(255,255,255,.55)'
  },
  {
    mode: 'dark',
    labelKey: 'settings.appearance.dark',
    background: 'linear-gradient(160deg,#243b55,#0d1b2a)',
    bar: 'rgba(30,30,32,.7)',
    window: '#2c2c2e',
    dock: 'rgba(255,255,255,.16)'
  }
] as const;

/** 外观：浅色/深色/自动、强调色、高亮色、侧栏图标大小与滚动条。 */
@Component({
  selector: 'app-appearance-pane',
  imports: [Icon],
  host: { style: 'display: contents' },
  template: `
    <div class="st-group">
      <div class="st-appear">
        @for (swatch of swatches; track swatch.mode) {
          <div
            class="opt"
            [attr.aria-pressed]="system.appearance() === swatch.mode"
            [attr.data-appear]="swatch.mode"
            [class.on]="system.appearance() === swatch.mode"
            (click)="choose(swatch.mode)"
            (keydown.enter)="choose(swatch.mode)"
            (keydown.space)="$event.preventDefault(); choose(swatch.mode)"
            role="button"
            tabindex="0"
          >
            <div class="sw2" [style.background]="swatch.background">
              <div class="bar" [style.background]="swatch.bar"></div>
              <div
                class="wn"
                [style.background]="swatch.window"
                style="box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25)"
              ></div>
              <div class="dk" [style.background]="swatch.dock"></div>
            </div>
            <span>{{ i18n.t(swatch.labelKey) }}</span>
          </div>
        }
        <div
          class="opt"
          [attr.aria-pressed]="system.appearance() === 'auto'"
          [class.on]="system.appearance() === 'auto'"
          (click)="choose('auto')"
          (keydown.enter)="choose('auto')"
          (keydown.space)="$event.preventDefault(); choose('auto')"
          data-appear="auto"
          role="button"
          tabindex="0"
        >
          <div class="sw2" style="background: linear-gradient(110deg, #a8d8ea 0 50%, #243b55 50% 100%)">
            <div
              class="bar"
              style="background: linear-gradient(110deg, rgba(255, 255, 255, 0.62) 0 50%, rgba(30, 30, 32, 0.7) 50%)"
            ></div>
            <div class="wn" style="background: linear-gradient(110deg, #fff 0 50%, #2c2c2e 50%)"></div>
          </div>
          <span>{{ i18n.t('settings.appearance.auto') }}</span>
        </div>
      </div>
    </div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.appearance.accentColour') }}</div>
        <div class="rt">
          <div class="accs">
            @for (dot of accentDots(); track dot.key) {
              <span
                class="acc"
                [attr.aria-label]="dot.name"
                [attr.aria-pressed]="system.accent() === dot.key"
                [attr.data-accent]="dot.key"
                [class.on]="system.accent() === dot.key"
                [style.background]="dot.background"
                [title]="dot.name"
                (click)="setAccent(dot.key)"
                (keydown.enter)="setAccent(dot.key)"
                (keydown.space)="$event.preventDefault(); setAccent(dot.key)"
                role="button"
                tabindex="0"
              ></span>
            }
          </div>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.appearance.highlightColour') }}</div>
        <div class="rt">
          <div class="accs">
            @for (dot of highlightDots(); track dot.key) {
              <span
                class="acc"
                [attr.aria-label]="dot.name"
                [attr.aria-pressed]="system.highlight() === dot.key"
                [attr.data-hilite]="dot.key"
                [class.on]="system.highlight() === dot.key"
                [style.background]="dot.background"
                [title]="dot.name"
                (click)="setHighlight(dot.key)"
                (keydown.enter)="setHighlight(dot.key)"
                (keydown.space)="$event.preventDefault(); setHighlight(dot.key)"
                role="button"
                tabindex="0"
              ></span>
            }
          </div>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.appearance.sidebarIcons') }}</div>
        <div class="rt">
          <button
            class="btn"
            #sizes
            (click)="pickSidebarIcons(sizes)"
            data-pick="sidebarIcons"
            tabindex="0"
            type="button"
          >
            {{ sidebarIconLabel() }} <svg appIcon="g-chev-d"></svg>
          </button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.appearance.scrollbars') }}</div>
        <div class="rt">
          <button class="btn" #bars (click)="pickScrollbars(bars)" data-pick="scrollbars" tabindex="0" type="button">
            {{ scrollbarLabel() }} <svg appIcon="g-chev-d"></svg>
          </button>
        </div>
      </div>
    </div>
    <div class="hint" style="margin: -8px 0 0 4px">
      {{
        system.appearance() === 'auto' ?
          i18n.t('settings.appearance.autoHint')
        : i18n.t('settings.appearance.accentHint')
      }}
    </div>
  `
})
export class AppearancePane {
  private readonly theme = inject(ThemeService);
  private readonly popover = inject(PopoverService);

  protected readonly system = inject(SystemState);
  protected readonly swatches = SWATCHES;
  protected readonly i18n = useI18n();
  protected readonly accentDots = computed(() =>
    ACCENT_KEYS.map(key => ({
      key,
      name: this.i18n.t(ACCENTS[key].name),
      background: accentHex(ACCENTS[key], this.system.theme()) ?? MULTICOLOUR
    }))
  );
  protected readonly highlightDots = computed(() =>
    HIGHLIGHT_KEYS.map(key =>
      key === 'accent' ?
        { key, name: this.i18n.t('shell.appearance.accentColour'), background: 'var(--blue)' }
      : { key, name: this.i18n.t(ACCENTS[key].name), background: accentHex(ACCENTS[key], this.system.theme())! }
    )
  );
  protected readonly sidebarIconLabel = computed(() => this.i18n.t(SIDEBAR_SIZES[this.system.sidebarIcons()]));
  protected readonly scrollbarLabel = computed(() => this.i18n.t(SCROLLBAR_POLICIES[this.system.scrollbars()]));

  /** 选了外观、颜色或菜单项后面板整块重绘（原来的行为），只改外观的开关会回到初始值。 */
  readonly rerender = output<void>();

  protected choose(mode: Appearance): void {
    this.theme.setAppearance(mode);
    this.rerender.emit();
  }

  protected setAccent(key: AccentKey): void {
    this.theme.setAccent(key);
    this.rerender.emit();
  }

  protected setHighlight(key: HighlightKey): void {
    this.theme.setHighlight(key);
    this.rerender.emit();
  }

  protected pickSidebarIcons(anchor: Element): void {
    this.pick(anchor, SIDEBAR_SIZES, this.system.sidebarIcons);
  }

  protected pickScrollbars(anchor: Element): void {
    this.pick(anchor, SCROLLBAR_POLICIES, this.system.scrollbars);
  }

  /** 这两个按钮都是真的菜单，选了就写回系统状态（根元素的属性由主题服务同步）。 */
  private pick<T extends string>(
    anchor: Element,
    labelKeys: Readonly<Record<T, string>>,
    current: WritableSignal<T>
  ): void {
    this.popover.menuUnder(
      anchor,
      (Object.keys(labelKeys) as T[]).map(id => ({
        id,
        label: this.i18n.t(labelKeys[id]),
        checked: current() === id,
        run: () => {
          current.set(id);
          this.rerender.emit();
        }
      }))
    );
  }
}
