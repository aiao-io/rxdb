<script setup lang="ts">
/**
 * 同步部件的宿主（ADMIN-US-227；ADMIN-US-249 候选阶段 D）：在工作台且首次载入完成时才动态挂上部件。顶栏的同步组排在账号菜单
 * 之前；分支芯片挂底部状态栏左侧，状态标识与上次检查时间挂右侧。与 React、Angular 的同名组件对称。
 */
import {
  mountBranchSlot,
  mountNotificationsSlot,
  mountStatusSlot,
  mountSyncSlot
} from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import { SHOW_BELL_KEY, SHOW_PRESENCE_KEY, SHOW_SYNC_KEY, workbenchShell } from './workbench-shell';

/**
 * 各槽位挂什么：顶栏的同步组、底部状态栏左侧的分支芯片、右侧的状态标识与上次检查时间，以及顶栏的通知铃铛（ADMIN-US-265，同步组之后、
 * 账号菜单之前）。
 */
const mounts = {
  header: mountSyncSlot,
  branch: mountBranchSlot,
  status: mountStatusSlot,
  bell: mountNotificationsSlot
} as const;

const { part = 'header' } = defineProps<{
  /** 挂哪一处；缺省顶栏的同步组 */
  part?: keyof typeof mounts;
}>();

const host = useTemplateRef<HTMLSpanElement>('host');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mounts[part](host.value, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      mobile: workbenchShell.isMobile,
      navigate: path => workbenchShell.navigate(path),
      // 在线人数随偏好「显示在线成员」、同步组随「显示同步按钮」、铃铛随「显示通知铃铛」挂卸
      showPresence: () => workbenchShell.preferences.value.extension[SHOW_PRESENCE_KEY] !== false,
      showSync: () => workbenchShell.preferences.value.extension[SHOW_SYNC_KEY] !== false,
      showBell: () => workbenchShell.preferences.value.extension[SHOW_BELL_KEY] !== false,
      subscribePreferences: listener => workbenchShell.preferences.subscribe(listener)
    });
});
onUnmounted(() => dispose?.());
</script>
<template>
  <span
    ref="host"
    class="contents"
  ></span>
</template>
