<script setup lang="ts">
/** 外壳顶栏右侧的全局账号菜单（只显示头像，D-26）：邮箱与登录状态、「本机数据（未同步）」入口（ADMIN-US-237）与退出账号。 */
import { localDataPath, mountAccount } from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import { workbenchShell } from './workbench-shell';

const host = useTemplateRef<HTMLSpanElement>('host');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mountAccount(host.value, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      navigate: url => workbenchShell.navigate(url),
      currentUrl: () => `${window.location.pathname}${window.location.search}${window.location.hash}`,
      localDataPath: localDataPath()
    });
});
onUnmounted(() => dispose?.());
</script>
<template><span ref="host"></span></template>
