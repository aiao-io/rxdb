<script setup lang="ts">
/** 顶栏的位置标识（ADMIN-US-227）：「本机数据（未同步）」或空间名；它也是空间切换器的开关（ADMIN-US-237）。 */
import { authSession, mountShellLocation } from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import { workbenchShell } from './workbench-shell';

const host = useTemplateRef<HTMLSpanElement>('host');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mountShellLocation(host.value, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      navigate: path => workbenchShell.navigate(path),
      session: authSession()
    });
});
onUnmounted(() => dispose?.());
</script>
<template><span ref="host"></span></template>
