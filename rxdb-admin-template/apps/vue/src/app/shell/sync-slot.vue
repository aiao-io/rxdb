<script setup lang="ts">
/** 顶栏同步组的宿主（ADMIN-US-227）：在某个空间时才动态挂上同步组，排在账号菜单之前。 */
import { mountSyncSlot } from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import { workbenchShell } from './workbench-shell';

const host = useTemplateRef<HTMLSpanElement>('host');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mountSyncSlot(host.value, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      mobile: workbenchShell.isMobile,
      navigate: path => workbenchShell.navigate(path)
    });
});
onUnmounted(() => dispose?.());
</script>
<template><span ref="host"></span></template>
