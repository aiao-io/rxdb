<script setup lang="ts">
import { bindDockedPanelFocus, type PreferenceTab } from '@aiao/rxdb-admin';
import { ref, useTemplateRef, watch } from 'vue';
import { useAdminShell, useAdminStore } from '../context.js';
import { closeOnBackdrop, useModalDialog } from '../use-dialog.js';
import PreferencesPanel from './preferences-panel.vue';

/**
 * 偏好面板：由 schema 驱动的五个页签，页脚提供重置 / 复制 / 导入配置。
 *
 * 桌面端宽度下停靠在右侧，占据一列、界面随之变窄，这样调整顶栏部件等设置时能实时看到页面上的变化；
 * 移动端宽度下仍是覆盖在页面上的原生模态 `<dialog>`，焦点陷阱、Esc 与背景惰性由浏览器负责。
 * 所在页签、导入状态在关闭再打开、以及跨过断点切换呈现方式时保留。
 */
const shell = useAdminShell();
const ui = useAdminStore(shell.ui);
const mobile = useAdminStore(shell.isMobile);
const active = ref<PreferenceTab>('appearance');
const importing = ref(false);
const copyState = ref<'copy' | 'copied' | 'copyFailed'>('copy');

const close = (): void => shell.ui.setPreferencesOpen(false);
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
useModalDialog(dialog, () => ui.value.preferencesOpen, close);

const dock = useTemplateRef<HTMLElement>('dock');
const panel = useTemplateRef<InstanceType<typeof PreferencesPanel>>('panel');
// 浏览器不替非模态面板管理焦点：打开时焦点移到标题，关闭后还给打开前聚焦的元素
watch(
  dock,
  (element, _previous, onCleanup) => {
    const heading = panel.value?.title;
    if (element && heading) onCleanup(bindDockedPanelFocus(element, heading));
  },
  { flush: 'post' }
);
const onDockKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && !event.defaultPrevented) close();
};

const copy = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(shell.preferences.exportJson());
    copyState.value = 'copied';
  } catch {
    copyState.value = 'copyFailed';
  }
  setTimeout(() => {
    copyState.value = 'copy';
  }, 1500);
};
</script>

<template>
  <dialog
    v-if="mobile"
    ref="dialog"
    class="admin-drawer"
    aria-labelledby="admin-prefs-title"
    data-testid="admin-preferences"
    @click="closeOnBackdrop($event, close)"
  >
    <PreferencesPanel
      v-if="ui.preferencesOpen"
      v-model:active="active"
      v-model:importing="importing"
      :copy-state="copyState"
      @close="close"
      @copy="copy"
    />
  </dialog>
  <aside
    v-else-if="ui.preferencesOpen"
    ref="dock"
    class="admin-prefs-panel"
    aria-labelledby="admin-prefs-title"
    data-testid="admin-preferences"
    @keydown="onDockKeydown"
  >
    <div class="admin-prefs-inner">
      <PreferencesPanel
        ref="panel"
        v-model:active="active"
        v-model:importing="importing"
        :copy-state="copyState"
        @close="close"
        @copy="copy"
      />
    </div>
  </aside>
</template>
