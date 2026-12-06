<script setup lang="ts">
/**
 * 外壳布局：菜单、当前地址、导航状态交给 AdminLayout，路由出口作为内容区。
 *
 * 本机工作台库已下线（ADMIN-US-267）：外壳根上不再创建、打开或注入本机库，侧栏只有工作台的菜单，命令面板的数据记录来源由工作台布局
 * 登记（ADMIN-US-247），换号判定与本页持有的账号比对（`followSessionAccount()`），不再读本机库的身份。
 */
import { AdminLayout } from '@aiao/rxdb-admin-vue';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { Database } from '@lucide/vue';
import {
  authSession,
  closeSpaceTabs,
  followSessionAccount,
  locationGrants,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { computed, onUnmounted, shallowRef } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import AccountMenu from './shell/account-menu.vue';
import SyncSlot from './shell/sync-slot.vue';
import { loginUrl } from './shell/auth-gate';
import PushableBadge from './shell/pushable-badge.vue';
import { buildSpaceMenu, pushableBadgeOf } from './shell/workbench-menu';
import { navigating } from './router';
import { workbenchShell } from './shell/workbench-shell';
const route = useRoute();
const router = useRouter();
const { t } = useI18n();
// 外壳的位置信号（ADMIN-US-227）：侧栏的工作台菜单按它里面的权限决定成员页等（ADMIN-US-237）
const here = shallowRef(shellLocation.value);
const stopHere = shellLocation.subscribe(() => {
  here.value = shellLocation.value;
});
onUnmounted(stopHere);
// 交给外壳页签栏的地址不含片段：页签栏把地址存进本机存储，邀请链接的片段（`#join=…`）里是明文令牌（ADMIN-US-245）
const layoutUrl = computed(() => route.fullPath.split('#')[0]);
// 侧栏（ADMIN-US-237）：工作台的菜单按位置信号里的授权快照查功能权限表（ADMIN-US-242），命令面板读同一份菜单
const menu = computed(() => buildSpaceMenu(locationGrants(here.value), t));
// 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台副本还是原账号的，
// 重新载入，换到那个账号自己的副本（ADMIN-US-222 AC#4）
const stopFollow = followSessionAccount(authSession(), {
  closeTabs: () => closeSpaceTabs(workbenchShell.tabs),
  signedOut: () =>
    void router.push(loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`)),
  switched: () => window.location.reload()
});
onUnmounted(stopFollow);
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
      ><PushableBadge
        v-if="pushableBadgeOf(node.id)"
        :entity="pushableBadgeOf(node.id)!.entity"
        :usage="pushableBadgeOf(node.id)!.usage"
    /></template>
    <template #header-end><SyncSlot /><SyncSlot part="bell" /><AccountMenu /></template>
    <!-- 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间 -->
    <template #status-bar-start><SyncSlot part="branch" /></template>
    <template #status-bar-end><SyncSlot part="status" /></template>
    <RouterView />
  </AdminLayout>
</template>
