<script setup lang="ts">
/** 本机数据（未同步）子树顶部的常驻横幅（ADMIN-US-237）：写明不是工作台的数据，给出「回到工作台」。 */
import { mountLocalDataBanner } from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import { workbenchShell } from './workbench-shell';

const host = useTemplateRef<HTMLDivElement>('host');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mountLocalDataBanner(host.value, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      navigate: url => workbenchShell.navigate(url)
    });
});
onUnmounted(() => dispose?.());
</script>
<template>
  <div
    ref="host"
    class="shrink-0"
  ></div>
</template>
