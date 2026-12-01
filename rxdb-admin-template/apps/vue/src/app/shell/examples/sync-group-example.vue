<script setup lang="ts">
/**
 * 顶栏同步组的 Vue 替换示例（ADMIN-US-227 AC#6）：用 Vue 原生组件实现与内置同步组同一份 testid 契约。
 *
 * @remarks
 * 状态与命令只经 `useSyncWorkbench()` 取；同步中心的面板登记点不在绑定的键里，直接读内核的 `centerPanel`。
 * 折叠级别与内置同步组相同：外壳判为移动端为 2，视口窄于 `syncGroupCollapseWidth` 为 1，其余为 0。
 * 文案沿用协作词条（`collaboration.<中文原文>`），经应用的 i18n 运行时翻译。
 * 本文件不被任何路由或根组件引用，因此不进生产包；要替换内置同步组时，把它放进 `AdminLayout` 的 `#header-end`、排在账号菜单之前。
 */
import { useAdminStore } from '@aiao/rxdb-admin-vue';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { CloudDownload, CloudUpload, LayoutDashboard, RefreshCw, X } from '@lucide/vue';
import {
  defaultSyncWorkbench,
  syncGroupCollapseWidth,
  type SyncCommand,
  type SyncDisabledReason
} from '@rxdb-admin-template/collaboration';
import { computed, onScopeDispose, ref, shallowRef, useId } from 'vue';
import { useSyncWorkbench } from '../sync-workbench';
import { workbenchShell } from '../workbench-shell';

/** 拉取、推送两个按钮各自的标识、文案与图标。 */
const commands = [
  { command: 'pull', testid: 'sync-pull', countTestid: 'sync-pullable-count', text: '拉取', icon: CloudDownload },
  { command: 'push', testid: 'sync-push', countTestid: 'sync-pushable-count', text: '推送', icon: CloudUpload }
] as const;

/** 级别 2 展开后的浮层。 */
const panelClass =
  'absolute right-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg';

const {
  round,
  online,
  running,
  pushable,
  pullable,
  lastResult,
  centerOpen,
  pushDisabledReason,
  pullDisabledReason,
  push,
  pull,
  toggleCenter
} = useSyncWorkbench();
const { t } = useI18n();
const id = useId();
const expanded = ref(false);
const dismissedRound = ref(0);

/** 内核上登记的同步中心面板；没有登记时不渲染开关。 */
const workbench = defaultSyncWorkbench();
const panel = shallowRef(workbench.centerPanel);
onScopeDispose(
  workbench.subscribe(() => {
    panel.value = workbench.centerPanel;
  })
);

/** 折叠级别：外壳判为移动端为 2，视口窄于 1024 像素为 1，其余为 0。 */
const mobile = useAdminStore(workbenchShell.isMobile);
const media = window.matchMedia(`(max-width: ${syncGroupCollapseWidth - 0.02}px)`);
const narrow = shallowRef(media.matches);
const onNarrow = (): void => {
  narrow.value = media.matches;
};
media.addEventListener('change', onNarrow);
onScopeDispose(() => media.removeEventListener('change', onNarrow));
const collapse = computed((): 0 | 1 | 2 => {
  if (mobile.value) return 2;
  return narrow.value ? 1 : 0;
});

/** 协作词条的译文。 */
const label = (text: string, values: Record<string, unknown> = {}): string => t(`collaboration.${text}`, values);

const reasonOf = (command: SyncCommand): SyncDisabledReason | null =>
  command === 'push' ? pushDisabledReason.value : pullDisabledReason.value;

/** 点击时再按停用原因判一次：被拦下不调用命令。 */
const run = (command: SyncCommand): void => {
  if (reasonOf(command)) return;
  void (command === 'push' ? push() : pull());
};

/** 两个按钮的现场：停用时带原因文本（原因与下一步连成一句，读屏经 `aria-describedby` 读出）。 */
const buttons = computed(() =>
  commands.map(entry => {
    const reason = reasonOf(entry.command);
    return {
      ...entry,
      reasonId: `${id}-${entry.testid}-reason`,
      reasonText: reason ? label('{v0}。{v1}', { v0: reason.reason, v1: reason.next }) : undefined,
      count: entry.command === 'push' ? pushable.value : pullable.value,
      busy: running.value === entry.command
    };
  })
);

const status = computed(() => {
  if (running.value) return '同步中';
  return online.value ? '在线' : '离线';
});

const total = computed(() => pushable.value + (pullable.value ?? 0));

/** 级别 2 合并按钮的可访问名称：带单位读出待推送与待拉取，待拉取未知时写明尚未检查。 */
const pending = computed(() =>
  pullable.value === null ?
    label('推送与拉取：待推送 {v0} 条记录，待拉取尚未检查', { v0: pushable.value })
  : label('推送与拉取：待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: pushable.value, v1: pullable.value })
);

/** 本轮的结果提示：保留到下一轮开始或被关闭。 */
const result = computed(() => {
  const current = lastResult.value;
  return current && !running.value && current.round > dismissedRound.value ? current : null;
});
</script>

<template>
  <div
    data-testid="workbench-sync-group"
    role="group"
    class="relative flex items-center gap-1.5"
    :aria-label="label('推送与拉取')"
    :data-sync-round="round"
    :data-collapse="collapse"
  >
    <button
      v-if="collapse === 2"
      type="button"
      data-testid="sync-collapsed"
      class="btn btn-sm btn-ghost btn-square gap-1.5 text-sm font-medium"
      :aria-label="pending"
      :aria-expanded="expanded"
      :title="label('推送与拉取')"
      @click="expanded = !expanded"
    >
      <RefreshCw
        class="size-4"
        aria-hidden="true"
      />
      <span
        v-if="total > 0"
        class="badge badge-primary badge-sm"
        >{{ total }}</span
      >
    </button>
    <div
      v-if="collapse !== 2 || expanded"
      :class="collapse === 2 ? panelClass : 'contents'"
    >
      <span
        data-testid="sync-status"
        role="status"
        class="badge badge-ghost badge-sm whitespace-nowrap"
      >
        {{ label(status) }}
      </span>
      <template
        v-for="entry in buttons"
        :key="entry.testid"
      >
        <button
          type="button"
          :data-testid="entry.testid"
          class="btn btn-sm btn-ghost gap-1.5 text-sm font-medium"
          :class="{ 'btn-disabled pointer-events-auto': entry.reasonText }"
          :aria-disabled="entry.reasonText ? 'true' : undefined"
          :aria-describedby="entry.reasonText ? entry.reasonId : undefined"
          :title="entry.reasonText"
          @click="run(entry.command)"
        >
          <component
            :is="entry.icon"
            class="size-4"
            aria-hidden="true"
          />
          {{ label(entry.text) }}
          <span
            v-if="entry.busy"
            class="loading loading-spinner loading-xs"
          ></span>
          <span
            v-if="entry.count"
            :data-testid="entry.countTestid"
            class="badge badge-primary badge-sm"
            >{{ entry.count }}</span
          >
        </button>
        <span
          v-if="entry.reasonText"
          :id="entry.reasonId"
          class="sr-only"
          >{{ entry.reasonText }}</span
        >
      </template>
      <button
        v-if="panel"
        type="button"
        data-testid="sync-center-toggle"
        class="btn btn-sm btn-ghost gap-1.5 text-sm font-medium"
        :aria-controls="panel.id"
        :aria-expanded="centerOpen"
        @click="toggleCenter()"
      >
        <LayoutDashboard
          class="size-4"
          aria-hidden="true"
        />
        {{ label('同步中心') }}
      </button>
    </div>
  </div>
  <div
    v-if="result"
    data-testid="sync-result"
    class="alert alert-soft mt-1 flex items-start gap-2 text-sm"
    :class="result.kind === 'success' ? 'alert-success' : 'alert-error'"
    :data-source="`sync-round-${result.round}`"
    :data-kind="result.kind"
    :role="result.kind === 'success' ? 'status' : 'alert'"
  >
    <span class="min-w-0 flex-1">{{ result.message }}</span>
    <button
      type="button"
      class="btn btn-xs btn-ghost btn-square"
      :aria-label="label('关闭')"
      :title="label('关闭')"
      @click="dismissedRound = result.round"
    >
      <X
        class="size-3.5"
        aria-hidden="true"
      />
    </button>
  </div>
</template>
