<script setup lang="ts">
import {
  bindSortableList,
  moveVisibleWidget,
  toggleWidgetHidden,
  visibleWidgets,
  type WidgetKey
} from '@aiao/rxdb-admin';
import { Eye as EyeIcon, EyeOff as EyeOffIcon, GripVertical as GripVerticalIcon } from '@lucide/vue';
import { Button } from '@ui-sdk/vue/button';
import { computed, useTemplateRef, watch } from 'vue';
import { useAdminShell, useAdminStore, useAdminText } from '../context.js';

/**
 * 顶栏部件的顺序与显隐：拖拽（与页签栏同样的占位与让位动画）或上下方向键调整顺序，眼睛按钮切换显隐
 * （设置入口与登记为不可隐藏的自定义部件不可隐藏）。
 */
const shell = useAdminShell();
const t = useAdminText();
const prefs = useAdminStore(shell.preferences);
const textRevision = useAdminStore(shell.text);
const list = useTemplateRef<HTMLUListElement>('list');
const { pinned } = shell.widgetCatalog;

// 名称经 shell.widgetInfo 翻译（不走 t）：读文案修订号，语言切换后重新计算
const rowsOf = (keys: readonly WidgetKey[]): { key: WidgetKey; label: string }[] => {
  void textRevision.value;
  return keys.map(key => ({ key, label: shell.widgetInfo(key).label }));
};
const visible = computed(() => rowsOf(visibleWidgets(prefs.value.widget)));
const hidden = computed(() => rowsOf(prefs.value.widget.order.filter(key => prefs.value.widget.hidden.includes(key))));

const reorder = (from: number, to: number): void =>
  shell.preferences.setPath('widget.order', moveVisibleWidget(shell.preferences.value.widget, from, to));
const toggle = (key: WidgetKey): void =>
  shell.preferences.setPath('widget.hidden', toggleWidgetHidden(prefs.value.widget.hidden, key, pinned));
const pinnedTitle = (key: WidgetKey): string | undefined =>
  pinned.includes(key) ? t(key === 'preferences' ? 'prefs.widgets.pinned' : 'prefs.widgets.pinnedItem') : undefined;

// 拖放与页签栏共用 bindSortableList：预览只动 DOM，放下才写偏好；拖动中偏好有变（含别处改动）就撤销预览
const bindList = (element: HTMLUListElement): (() => void) =>
  bindSortableList(element, {
    itemSelector: '.admin-widget-row',
    axis: 'y',
    // 拖到最上或最下时指针常常越出列表：在整块部件区（含说明与已隐藏列表）里放手都算
    zone: element.parentElement ?? element,
    enabled: () => true,
    keys: () => visibleWidgets(shell.preferences.value.widget),
    onReorder: ({ from, to }) => reorder(from, to),
    watch: cancel => shell.preferences.subscribe(() => cancel())
  });

watch(
  list,
  (element, _previous, onCleanup) => {
    if (element) onCleanup(bindList(element));
  },
  { flush: 'post' }
);

const onKeyDown = (event: KeyboardEvent, key: WidgetKey): void => {
  const delta =
    event.key === 'ArrowUp' ? -1
    : event.key === 'ArrowDown' ? 1
    : 0;
  if (delta === 0 || event.target !== event.currentTarget) return;
  event.preventDefault();
  // 下标按按键那一刻的偏好取，不用渲染时捕获的：连按时上一次重排可能还没渲染完
  const index = visibleWidgets(shell.preferences.value.widget).indexOf(key);
  reorder(index, index + delta);
  requestAnimationFrame(() => document.getElementById(`prefs-widget-${key}`)?.focus());
};
</script>

<template>
  <div data-testid="pref-widgets">
    <p class="admin-row-hint mb-2">{{ t('prefs.widgets.dragHint') }}</p>
    <ul
      ref="list"
      class="admin-widget-list"
      :aria-label="t('prefs.widgets.visible')"
    >
      <li
        v-for="{ key, label } in visible"
        :id="`prefs-widget-${key}`"
        :key="key"
        class="admin-widget-row"
        tabindex="0"
        draggable="true"
        :data-testid="`pref-widget-${key}`"
        @keydown="onKeyDown($event, key)"
      >
        <GripVerticalIcon
          :size="16"
          class="admin-widget-handle"
          aria-hidden="true"
        />
        <span class="grow">{{ label }}</span>
        <Button
          type="button"
          class="btn btn-ghost btn-xs btn-square"
          :aria-label="`${t('prefs.widgets.hide')}：${label}`"
          :disabled="pinned.includes(key)"
          :title="pinnedTitle(key)"
          :data-testid="`pref-widget-toggle-${key}`"
          @click="toggle(key)"
        >
          <EyeIcon :size="14" />
        </Button>
      </li>
    </ul>
    <template v-if="hidden.length > 0">
      <p class="admin-row-hint mt-3 mb-1">{{ t('prefs.widgets.hidden') }}</p>
      <ul
        class="admin-widget-list"
        :aria-label="t('prefs.widgets.hidden')"
      >
        <li
          v-for="{ key, label } in hidden"
          :key="key"
          class="admin-widget-row"
          :data-testid="`pref-widget-${key}`"
        >
          <span class="grow line-through opacity-60">{{ label }}</span>
          <Button
            type="button"
            class="btn btn-ghost btn-xs btn-square"
            :aria-label="`${t('prefs.widgets.show')}：${label}`"
            :data-testid="`pref-widget-toggle-${key}`"
            @click="toggle(key)"
          >
            <EyeOffIcon :size="14" />
          </Button>
        </li>
      </ul>
    </template>
  </div>
</template>
