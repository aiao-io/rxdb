<script setup lang="ts">
import { AdminLayout } from '@aiao/rxdb-admin-vue';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { useRxDB } from '@aiao/rxdb-vue';
import { Database } from '@lucide/vue';
import {
  authSession,
  closeSpaceTabs,
  isLocalDataPath,
  opensLocalLibraryOnEntry,
  locationGrants,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { computed, onUnmounted, shallowRef, watch, watchEffect } from 'vue';
import { prepareOfflineShell } from '@rxdb-admin-template/collaboration/offline-shell';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { visibleEntityEntries } from './entities/entity-registry';
import AccountMenu from './shell/account-menu.vue';
import SyncSlot from './shell/sync-slot.vue';
import { loginUrl } from './shell/auth-gate';
import EntityCount from './shell/entity-count.vue';
import PushableBadge from './shell/pushable-badge.vue';
import { createRecordSearchSource } from './shell/record-search';
import { buildLocalMenu, buildSpaceMenu, entryOfMenuId, pushableBadgeOf } from './shell/workbench-menu';
import { navigating } from './router';
import { workbenchShell } from './shell/workbench-shell';
const db = useRxDB();
const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();
const entries = visibleEntityEntries(db.config.entities);
// 外壳的位置信号（ADMIN-US-227）：侧栏的工作台菜单按它里面的权限决定成员页等（ADMIN-US-237）
const here = shallowRef(shellLocation.value);
const stopHere = shellLocation.subscribe(() => {
  here.value = shellLocation.value;
});
onUnmounted(stopHere);
const local = computed(() => isLocalDataPath(route.path));
// 交给外壳页签栏的地址不含片段：页签栏把地址存进本机存储，邀请链接的片段（`#join=…`）里是明文令牌（ADMIN-US-245）
const layoutUrl = computed(() => route.fullPath.split('#')[0]);
// 侧栏（ADMIN-US-237）：本机数据子树里是本机数据的菜单，其余是工作台的菜单；工作台的菜单按位置信号里的授权快照查功能权限表
// （ADMIN-US-242），命令面板读同一份菜单
const menu = computed(() => {
  if (local.value) return buildLocalMenu(db.config.entities, t);
  return buildSpaceMenu(locationGrants(here.value), t);
});
// 命令面板的记录搜索查的是本机数据库：只在本机数据子树里登记（工作台的搜索归 ADMIN-US-247）
watchEffect(onCleanup => {
  void locale.value;
  if (!local.value) return;
  onCleanup(workbenchShell.palette.registerSource(createRecordSearchSource(db, url => void router.push(url), t)));
});
// 离线外壳（ADMIN-US-237 AC#10）：本机数据子树里，本机数据的库连上之后把已加载的资源交给离线外壳缓存，本机数据的页面
// 离线也打得开（工作台路由由协作界面在工作台库打开之后准备）。只含它的轻量子入口，不把协作代码带进首屏
// 备份页除外：它的恢复只支持还没连接的空库，外壳抢先连上会让恢复被拒（opensLocalLibraryOnEntry）
const adapter = db.config.sync.local?.adapter;
const opensLocalLibrary = computed(() => opensLocalLibraryOnEntry(route.path));
watch(
  opensLocalLibrary,
  opens => {
    if (!adapter || !opens) return;
    void db
      .connect(adapter)
      .then(() => prepareOfflineShell())
      .catch((error: unknown) => console.error('离线外壳准备失败', error));
  },
  { immediate: true }
);
// 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台库还是原账号的，
// 重新载入，换到那个账号自己的库（ADMIN-US-222）
const session = authSession();
let previous = session.user?.id ?? null;
const follow = () => {
  // 退出或换成另一个账号：关掉工作台地址的页签（页签栏按设备共用，ADMIN-US-237 AC#9）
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
    :url="layoutUrl"
    :navigating="navigating"
  >
    <template #brand-icon
      ><Database
        :size="16"
        aria-hidden="true"
    /></template>
    <!-- 工作台菜单（ADMIN-US-231）：「我的修改」入口与「数据」组各实体上的未推送条数 -->
    <template #menu-extra="{ node }"
      ><EntityCount
        v-if="entryOfMenuId(entries, node.id)"
        :entry="entryOfMenuId(entries, node.id)!" /><PushableBadge
        v-else-if="pushableBadgeOf(node.id)"
        :entity="pushableBadgeOf(node.id)!.entity"
        :usage="pushableBadgeOf(node.id)!.usage"
    /></template>
    <!-- 本机数据（未同步）的页面上没有同步组（ADMIN-US-237 AC#3、AC#12）；内核仍留在工作台，回执与通知照收 -->
    <template #header-end
      ><SyncSlot v-if="!local" /><SyncSlot part="bell" /><AccountMenu
    /></template>
    <!-- 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间；本机数据子树里没有 -->
    <template
      v-if="!local"
      #status-bar-start
      ><SyncSlot part="branch"
    /></template>
    <template
      v-if="!local"
      #status-bar-end
      ><SyncSlot part="status"
    /></template>
    <RouterView />
  </AdminLayout>
</template>
