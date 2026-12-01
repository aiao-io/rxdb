<script setup lang="ts">
/**
 * 旧地址 `/collaboration`（ADMIN-US-237 AC#6）：去最近空间上次停留的页面，没有或已不可访问时去空间列表页；
 * 邀请片段带到空间列表页。替换当前地址，后退不回到旧地址。
 */
import { collaborationRedirect } from '@rxdb-admin-template/collaboration';
import { authSession } from '@rxdb-admin-template/collaboration/auth';
import { onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();
let cancelled = false;
onUnmounted(() => {
  cancelled = true;
});
void collaborationRedirect(authSession(), window.location.hash).then(path => {
  if (!cancelled) void router.replace(path);
});
</script>
<template><span hidden></span></template>
