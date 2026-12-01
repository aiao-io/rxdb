/**
 * 顶栏同步组的 Angular 替换示例（ADMIN-US-227 AC#6）：用 Angular 原生组件实现与内置同步组同一份 testid 契约。
 *
 * @remarks
 * 状态与命令只经 `useSyncWorkbench()` 取；同步中心的面板登记点不在绑定的键里，直接读内核的 `centerPanel`。
 * 折叠级别与内置同步组相同：外壳判为移动端为 2，视口窄于 `syncGroupCollapseWidth` 为 1，其余为 0。
 * 文案沿用协作词条（`collaboration.<中文原文>`），经应用的 i18n 运行时翻译。
 * 本文件不被任何路由或根组件引用，因此不进生产包；要替换内置同步组时，把它放进 `AdminLayout` 的 `headerEnd`、排在账号菜单之前。
 */
import { injectAdminStore } from '@aiao/rxdb-admin-angular';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, DestroyRef, inject, signal, type Signal } from '@angular/core';
import {
  LucideCloudDownload,
  LucideCloudUpload,
  LucideDynamicIcon,
  LucideLayoutDashboard,
  LucideRefreshCw,
  LucideX
} from '@lucide/angular';
import {
  defaultSyncWorkbench,
  syncGroupCollapseWidth,
  type SyncCenterPanel,
  type SyncCommand,
  type SyncDisabledReason
} from '@rxdb-admin-template/collaboration';
import { useSyncWorkbench } from '../sync-workbench';
import { workbenchShell } from '../workbench-shell';

/** 折叠级别 1 的媒体查询：视口宽小于 `syncGroupCollapseWidth`。 */
const narrowQuery = `(max-width: ${syncGroupCollapseWidth - 0.02}px)`;

/** 拉取、推送两个按钮各自的标识、文案与图标。 */
const commands = [
  { command: 'pull', testid: 'sync-pull', countTestid: 'sync-pullable-count', text: '拉取', icon: LucideCloudDownload },
  { command: 'push', testid: 'sync-push', countTestid: 'sync-pushable-count', text: '推送', icon: LucideCloudUpload }
] as const;

let sequence = 0;

/** 视口是否窄于 1024 像素，须在注入上下文里调用；注入上下文销毁时停止监听。 */
function injectNarrow(): Signal<boolean> {
  const media = window.matchMedia(narrowQuery);
  const narrow = signal(media.matches);
  const onChange = (): void => narrow.set(media.matches);
  media.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() => media.removeEventListener('change', onChange));
  return narrow.asReadonly();
}

/** 内核上登记的同步中心面板，须在注入上下文里调用；没有登记时不渲染开关。 */
function injectCenterPanel(): Signal<SyncCenterPanel | undefined> {
  const workbench = defaultSyncWorkbench();
  const panel = signal(workbench.centerPanel);
  inject(DestroyRef).onDestroy(workbench.subscribe(() => panel.set(workbench.centerPanel)));
  return panel.asReadonly();
}

/** 顶栏同步组的 Angular 替换示例：状态标识、「拉取」、「推送」、同步中心开关（面板登记之后）与每轮的结果提示。 */
@Component({
  selector: 'app-sync-group-example',
  imports: [LucideDynamicIcon, LucideLayoutDashboard, LucideRefreshCw, LucideX],
  host: { style: 'display: contents' },
  template: `
    <div
      class="relative flex items-center gap-1.5"
      [attr.aria-label]="label('推送与拉取')"
      [attr.data-collapse]="collapse()"
      [attr.data-sync-round]="sync.round()"
      data-testid="workbench-sync-group"
      role="group"
    >
      @if (collapse() === 2) {
        <button
          class="btn btn-sm btn-ghost btn-square gap-1.5 text-sm font-medium"
          [attr.aria-expanded]="expanded()"
          [attr.aria-label]="pending()"
          [title]="label('推送与拉取')"
          (click)="expanded.set(!expanded())"
          data-testid="sync-collapsed"
          type="button"
        >
          <svg class="size-4" aria-hidden="true" lucideRefreshCw></svg>
          @if (total() > 0) {
            <span class="badge badge-primary badge-sm">{{ total() }}</span>
          }
        </button>
      }
      @if (collapse() !== 2 || expanded()) {
        <div [class]="collapse() === 2 ? panelClass : 'contents'">
          <span class="badge badge-ghost badge-sm whitespace-nowrap" data-testid="sync-status" role="status">
            {{ label(status()) }}
          </span>
          @for (entry of commands; track entry.testid) {
            @let reason = reasonOf(entry.command);
            @let count = entry.command === 'push' ? sync.pushable() : sync.pullable();
            <button
              class="btn btn-sm btn-ghost gap-1.5 text-sm font-medium"
              [attr.aria-describedby]="reason ? id + '-' + entry.testid + '-reason' : null"
              [attr.aria-disabled]="reason ? 'true' : null"
              [attr.data-testid]="entry.testid"
              [attr.title]="reason ? reasonText(reason) : null"
              [class.btn-disabled]="!!reason"
              [class.pointer-events-auto]="!!reason"
              (click)="run(entry.command)"
              type="button"
            >
              <svg class="size-4" [lucideIcon]="entry.icon" aria-hidden="true"></svg>
              {{ label(entry.text) }}
              @if (sync.running() === entry.command) {
                <span class="loading loading-spinner loading-xs"></span>
              }
              @if (count) {
                <span class="badge badge-primary badge-sm" [attr.data-testid]="entry.countTestid">{{ count }}</span>
              }
            </button>
            @if (reason) {
              <span class="sr-only" [id]="id + '-' + entry.testid + '-reason'">{{ reasonText(reason) }}</span>
            }
          }
          @if (panel(); as registered) {
            <button
              class="btn btn-sm btn-ghost gap-1.5 text-sm font-medium"
              [attr.aria-controls]="registered.id"
              [attr.aria-expanded]="sync.centerOpen()"
              (click)="sync.toggleCenter()"
              data-testid="sync-center-toggle"
              type="button"
            >
              <svg class="size-4" aria-hidden="true" lucideLayoutDashboard></svg>
              {{ label('同步中心') }}
            </button>
          }
        </div>
      }
    </div>
    @if (result(); as current) {
      <div
        class="alert alert-soft mt-1 flex items-start gap-2 text-sm"
        [attr.data-kind]="current.kind"
        [attr.data-source]="'sync-round-' + current.round"
        [attr.role]="current.kind === 'success' ? 'status' : 'alert'"
        [class.alert-error]="current.kind !== 'success'"
        [class.alert-success]="current.kind === 'success'"
        data-testid="sync-result"
      >
        <span class="min-w-0 flex-1">{{ current.message }}</span>
        <button
          class="btn btn-xs btn-ghost btn-square"
          [attr.aria-label]="label('关闭')"
          [title]="label('关闭')"
          (click)="dismissedRound.set(current.round)"
          type="button"
        >
          <svg class="size-3.5" aria-hidden="true" lucideX></svg>
        </button>
      </div>
    }
  `
})
export class SyncGroupExample {
  private readonly t = useI18n().t;
  private readonly mobile = injectAdminStore(workbenchShell.isMobile);
  private readonly narrow = injectNarrow();
  protected readonly sync = useSyncWorkbench();
  protected readonly panel = injectCenterPanel();
  protected readonly commands = commands;
  protected readonly id = `sync-group-example-${++sequence}`;
  /** 级别 2 展开后的浮层。 */
  protected readonly panelClass =
    'absolute right-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg';
  protected readonly expanded = signal(false);
  protected readonly dismissedRound = signal(0);

  /** 折叠级别：外壳判为移动端为 2，视口窄于 1024 像素为 1，其余为 0。 */
  protected readonly collapse = computed((): 0 | 1 | 2 => {
    if (this.mobile()) return 2;
    return this.narrow() ? 1 : 0;
  });

  protected readonly status = computed(() => {
    if (this.sync.running()) return '同步中';
    return this.sync.online() ? '在线' : '离线';
  });

  protected readonly total = computed(() => this.sync.pushable() + (this.sync.pullable() ?? 0));

  /** 级别 2 合并按钮的可访问名称：带单位读出待推送与待拉取，待拉取未知时写明尚未检查。 */
  protected readonly pending = computed(() => {
    const pullable = this.sync.pullable();
    const pushable = this.sync.pushable();
    return pullable === null ?
        this.label('推送与拉取：待推送 {v0} 条记录，待拉取尚未检查', { v0: pushable })
      : this.label('推送与拉取：待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: pushable, v1: pullable });
  });

  /** 本轮的结果提示：保留到下一轮开始或被关闭。 */
  protected readonly result = computed(() => {
    const result = this.sync.lastResult();
    return result && !this.sync.running() && result.round > this.dismissedRound() ? result : null;
  });

  /** 协作词条的译文。 */
  protected label(text: string, values: Record<string, unknown> = {}): string {
    return this.t(`collaboration.${text}`, values);
  }

  /** 原因与下一步连成一句，读屏经 `aria-describedby` 读出。 */
  protected reasonText(reason: SyncDisabledReason): string {
    return this.label('{v0}。{v1}', { v0: reason.reason, v1: reason.next });
  }

  protected reasonOf(command: SyncCommand): SyncDisabledReason | null {
    return command === 'push' ? this.sync.pushDisabledReason() : this.sync.pullDisabledReason();
  }

  /** 点击时再按停用原因判一次：被拦下不调用命令。 */
  protected run(command: SyncCommand): void {
    if (!this.reasonOf(command)) void this.sync[command]();
  }
}
