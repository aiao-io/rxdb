<script setup lang="ts">
import { AdminLayout } from '@aiao/rxdb-admin-vue';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { useRxDB } from '@aiao/rxdb-vue';
import { Database } from '@lucide/vue';
import {
  authSession,
  closeSpaceTabs,
  parseSpacePath,
  sameSpace,
  shellLocation,
  SpaceLocations
} from '@rxdb-admin-template/collaboration/auth';
import { computed, onUnmounted, shallowRef, watch, watchEffect } from 'vue';
import { prepareOfflineShell } from '@rxdb-admin-template/collaboration/offline-shell';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { visibleEntityEntries } from './entities/entity-registry';
import AccountMenu from './shell/account-menu.vue';
import ShellLocation from './shell/shell-location.vue';
import SyncSlot from './shell/sync-slot.vue';
import { loginUrl } from './shell/auth-gate';
import EntityCount from './shell/entity-count.vue';
import { createRecordSearchSource } from './shell/record-search';
import { buildSpaceMenu, buildWorkbenchMenu, entryOfMenuId } from './shell/workbench-menu';
import { navigating } from './router';
import { workbenchShell } from './shell/workbench-shell';
const db = useRxDB();
const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();
const entries = visibleEntityEntries(db.config.entities);
// 外壳的位置信号（ADMIN-US-227）：侧栏的空间菜单按它里面的权限决定成员页（ADMIN-US-237）
const here = shallowRef(shellLocation.value);
const stopHere = shellLocation.subscribe(() => {
  here.value = shellLocation.value;
});
onUnmounted(stopHere);
const inSpace = computed(() => parseSpacePath(route.path));
// 空间子树里侧栏换成空间菜单，其余地址是本机数据菜单
const menu = computed(() => {
  const space = inSpace.value;
  if (!space) return buildWorkbenchMenu(db.config.entities, t);
  const current = here.value;
  const permissions = current.kind === 'space' && sameSpace(current, space.space) ? current.permissions : [];
  return buildSpaceMenu(space.space, permissions, t);
});
// 命令面板的记录搜索查的是本机数据库：空间子树里不登记，免得跳转离开空间（空间内搜索归 ADMIN-US-247）
watchEffect(onCleanup => {
  void locale.value;
  if (inSpace.value) return;
  onCleanup(workbenchShell.palette.registerSource(createRecordSearchSource(db, url => void router.push(url), t)));
});
// 离线外壳（ADMIN-US-237 AC#10）：工作台库连上之后把已加载的资源交给离线外壳缓存，本机数据的页面离线也打得开。
// 只含它的轻量子入口，不把协作代码带进首屏
const adapter = db.config.sync.local?.adapter;
if (adapter)
  void db
    .connect(adapter)
    .then(() => prepareOfflineShell())
    .catch((error: unknown) => console.error('离线外壳准备失败', error));
// 上次位置（ADMIN-US-237）：每次停留都记下，切换器与旧地址按它回到原页面
watch(
  () => route.path,
  path => {
    const user = authSession().user;
    if (user) new SpaceLocations(window.localStorage, user.id).visit(path);
  },
  { immediate: true }
);
// 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台库还是原账号的，
// 重新载入，换到那个账号自己的库（ADMIN-US-222）
const session = authSession();
let previous = session.user?.id ?? null;
const follow = () => {
  // 退出或换成另一个账号：关掉空间地址的页签（页签栏按设备共用，ADMIN-US-237 AC#9）
  const next = session.user?.id ?? null;
  if (previous && next !== previous) closeSpaceTabs(workbenchShell.tabs);
  previous = next;
  if (!session.user)
    void router.push(loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`));
  else if (session.user.id !== db.config.identity?.subject) window.location.reload();
};
session.addEventListener('identity', follow);
onUnmounted(() => session.removeEventListener('identity', follow));
</script>
<template>
  <AdminLayout
    :menu="menu"
    :url="route.fullPath"
    :navigating="navigating"
  >
    <template #brand-icon
      ><Database
        :size="16"
        aria-hidden="true"
    /></template>
    <template #menu-extra="{ node }"
      ><EntityCount
        v-if="entryOfMenuId(entries, node.id)"
        :entry="entryOfMenuId(entries, node.id)!"
    /></template>
    <template #header-start><ShellLocation /></template>
    <template #header-end><SyncSlot /><AccountMenu /></template>
    <RouterView />
  </AdminLayout>
</template>
