<script setup lang="ts">
/**
 * 外壳布局：菜单、当前地址、导航状态交给 AdminLayout，路由出口作为内容区。
 *
 * 本机工作台库已下线（ADMIN-US-267）：外壳根上不再创建、打开或注入本机库，侧栏只有工作台的菜单，命令面板的数据记录来源由工作台布局
 * 登记（ADMIN-US-247），换号判定与本页持有的账号比对（`followSessionAccount()`），不再读本机库的身份。
 */
import type { WidgetKey } from '@aiao/rxdb-admin';
import { AdminLayout, useAdminStore } from '@aiao/rxdb-admin-vue';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { ArrowLeft, Database, Settings, SlidersHorizontal } from '@lucide/vue';
import {
  authSession,
  closeSpaceTabs,
  followSessionAccount,
  locationGrants,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { computed, h, onUnmounted, ref, shallowRef } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import AccountMenu from './shell/account-menu.vue';
import SyncSlot from './shell/sync-slot.vue';
import { loginUrl } from './shell/auth-gate';
import PushableBadge from './shell/pushable-badge.vue';
import { navigating } from './router';
import { buildSpaceMenu, pushableBadgeOf } from './shell/workbench-menu';
import { workbenchShell } from './shell/workbench-shell';
const route = useRoute();
const router = useRouter();
const { t } = useI18n();
// 侧栏（ADMIN-US-237）：工作台的菜单按位置信号里的授权快照查功能权限表（ADMIN-US-242），命令面板读同一份菜单
const here = shallowRef(shellLocation.value);
const stopHere = shellLocation.subscribe(() => {
  here.value = shellLocation.value;
});
onUnmounted(stopHere);
const menu = computed(() => buildSpaceMenu(locationGrants(here.value), t));
// 侧栏设置子菜单（D-26 第 1 项）：打开时侧栏换成「设置」组的子项，返回按钮回到主菜单；主菜单不含设置组与搜索页
const settingsOpen = ref(false);
const settings = computed(() => menu.value.find(node => node.id === 'space-settings')?.children ?? []);
const navigationMenu = computed(() =>
  settingsOpen.value ?
    settings.value
  : menu.value.filter(node => node.id !== 'space-settings' && node.id !== 'space-search')
);
// 侧栏在布局里是否存在：没有侧栏时设置按钮与账号菜单补进顶栏
const layout = useAdminStore(workbenchShell.layout);
const showSidebar = computed(() => layout.value.showSidebar);
// 偏好部件由侧栏账号块里的按钮接管，从顶栏移出（与 React 外壳一致）
const HIDDEN_HEADER_WIDGETS: readonly WidgetKey[] = ['preferences'];
// 交给外壳页签栏的地址不含片段：页签栏把地址存进本机存储，邀请链接的片段（`#join=…`）里是明文令牌（ADMIN-US-245）
const layoutUrl = computed(() => route.fullPath.split('#')[0]);
// 返回主菜单与设置/偏好按钮：侧栏账号块与无侧栏时的顶栏共用同一份渲染函数
const backButton = computed(() =>
  h(
    'button',
    {
      type: 'button',
      class: 'workbench-sidebar-action btn btn-ghost btn-sm',
      'aria-label': t('shell.backToMenu'),
      title: t('shell.backToMenu'),
      'data-testid': 'workbench-settings-back',
      onClick: () => {
        settingsOpen.value = false;
      }
    },
    [h(ArrowLeft, { size: 16, 'aria-hidden': 'true' }), h('span', { class: 'admin-menu-label' }, t('shell.backToMenu'))]
  )
);
const settingsButton = computed(() =>
  settingsOpen.value ?
    h(
      'button',
      {
        type: 'button',
        class: 'workbench-sidebar-action btn btn-ghost btn-sm',
        'aria-label': t('prefs.title'),
        title: t('prefs.title'),
        'data-testid': 'workbench-preferences',
        onClick: () => workbenchShell.ui.setPreferencesOpen(true)
      },
      [
        h(SlidersHorizontal, { size: 16, 'aria-hidden': 'true' }),
        h('span', { class: 'admin-menu-label' }, t('prefs.title'))
      ]
    )
  : h(
      'button',
      {
        type: 'button',
        class: 'workbench-sidebar-action btn btn-ghost btn-sm',
        'aria-label': t('shell.settings'),
        title: t('shell.settings'),
        'data-testid': 'workbench-settings',
        onClick: () => {
          settingsOpen.value = true;
        }
      },
      [h(Settings, { size: 16, 'aria-hidden': 'true' }), h('span', { class: 'admin-menu-label' }, t('shell.settings'))]
    )
);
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
    :navigation-menu="navigationMenu"
    :hidden-header-widgets="HIDDEN_HEADER_WIDGETS"
    :url="layoutUrl"
    :navigating="navigating"
  >
    <template #brand-icon
      ><Database
        :size="16"
        aria-hidden="true"
    /></template>
    <template
      v-if="settingsOpen"
      #sidebar-start
      ><component :is="backButton"
    /></template>
    <template #sidebar-end
      ><div class="workbench-sidebar-account"><AccountMenu sidebar /><component :is="settingsButton" /></div
    ></template>
    <!-- 工作台菜单（ADMIN-US-231）：「我的修改」入口与「数据」组各实体上的未推送条数 -->
    <template #menu-extra="{ node }"
      ><PushableBadge
        v-if="pushableBadgeOf(node.id)"
        :entity="pushableBadgeOf(node.id)!.entity"
        :usage="pushableBadgeOf(node.id)!.usage"
    /></template>
    <template #header-end
      ><SyncSlot /><SyncSlot part="bell" /><template v-if="!showSidebar"
        ><component
          :is="backButton"
          v-if="settingsOpen" /><component :is="settingsButton" /><AccountMenu /></template
    ></template>
    <!-- 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间 -->
    <template #status-bar-start><SyncSlot part="branch" /></template>
    <template #status-bar-end><SyncSlot part="status" /></template>
    <Suspense>
      <RouterView />
      <template #fallback>
        <div
          class="flex h-full items-center justify-center"
          data-testid="loading-fallback"
          :aria-label="t('app.loading')"
        >
          <span class="loading loading-spinner loading-lg"></span>
        </div>
      </template>
    </Suspense>
  </AdminLayout>
</template>
