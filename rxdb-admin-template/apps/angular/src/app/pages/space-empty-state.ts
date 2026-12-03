import type { EntityType } from '@aiao/rxdb';
import { useCount, type RxDBResource } from '@aiao/rxdb-angular';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  Injector,
  input,
  runInInjectionContext,
  signal,
  type OnInit
} from '@angular/core';
import { localImportEntry, spaceEmptyState, type ShellLocation } from '@rxdb-admin-template/collaboration/auth';

/** 不带条件的计数：因筛选而没有结果时不算空。 */
const ALL_RECORDS = { where: { combinator: 'and' as const, rules: [] } };

/**
 * 工作台实体页的空态（ADMIN-US-240 AC#2）：该实体一条记录都没有时在列表上方写明还没有记录；编辑者写明用列表的「+ 新增」录入，并给出
 * 「从本机数据导入…」（与上下文区的入口同一个出现条件、同一个打开函数），只读成员写明有编辑权的成员可以添加。判定见 `spaceEmptyState()`。
 * 换实体时由页面重建（计数随实体建立）。
 */
@Component({
  selector: 'app-space-empty-state',
  host: { style: 'display: contents' },
  template: `@if (empty(); as state) {
    <div
      class="alert alert-soft mx-4 mt-2 flex flex-wrap items-center text-sm"
      data-testid="space-empty-state"
      role="status"
    >
      <span class="font-medium">{{ t('space.emptyTitle') }}</span>
      <span>{{ t(state.canAdd ? 'space.emptyAdd' : 'space.emptyReadonly') }}</span>
      @if (state.canImport) {
        <button class="btn btn-ghost btn-xs" (click)="openImport()" data-testid="space-empty-import" type="button">
          {{ t('space.emptyImport') }}
        </button>
      }
    </div>
  }`
})
export class SpaceEmptyStateComponent implements OnInit {
  private readonly injector = inject(Injector);
  private readonly importOpen = signal(localImportEntry.value);
  private readonly count = signal<RxDBResource<number> | null>(null);
  /** 当前实体 */
  readonly entity = input.required<EntityType>();
  /** 外壳的位置信号（工作台） */
  readonly here = input.required<ShellLocation>();
  readonly t = useI18n().t;
  /** 空态的内容；不需要时为 null。 */
  readonly empty = computed(() => {
    const count = this.count();
    return spaceEmptyState(this.here(), count?.hasValue() ? count.value() : null, this.importOpen());
  });
  constructor() {
    inject(DestroyRef).onDestroy(localImportEntry.subscribe(() => this.importOpen.set(localImportEntry.value)));
  }
  ngOnInit(): void {
    this.count.set(runInInjectionContext(this.injector, () => useCount(this.entity(), ALL_RECORDS)));
  }
  /** 打开导入预览。 */
  openImport(): void {
    this.importOpen()?.();
  }
}
