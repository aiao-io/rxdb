<script setup lang="ts">
import { History as HistoryIcon } from '@lucide/vue';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@ui-sdk/vue/menu';
import { computed } from 'vue';
import { useAdminShell, useAdminStore, useAdminText } from '../context.js';
import { interceptNavigation } from '../layout/intercept-navigation.js';
import { MENU_CONTENT_CLASS, MENU_ITEM_CLASS } from '../menu-styles.js';

/**
 * 访问历史下拉（ui-sdk 菜单）：按最近访问排列已打开的页签；没有可列出的页签时不渲染。
 */
const shell = useAdminShell();
const t = useAdminText();
const tabsState = useAdminStore(shell.tabs);

const titled = computed(() => {
  const { tabs, history } = tabsState.value;
  return history.flatMap(key => {
    const tab = tabs.find(candidate => candidate.key === key);
    return tab ? [tab] : [];
  });
});
</script>

<template>
  <Menu v-if="titled.length > 0">
    <MenuTrigger
      class="btn btn-ghost btn-xs btn-square shrink-0"
      :aria-label="t('tabbar.history')"
      data-testid="admin-tab-history"
    >
      <HistoryIcon :size="14" />
    </MenuTrigger>
    <MenuContent
      align="end"
      :class="`${MENU_CONTENT_CLASS} max-h-72 w-56 overflow-y-auto`"
    >
      <MenuItem
        v-for="tab in titled"
        :key="tab.key"
        :value="tab.key"
        :class="MENU_ITEM_CLASS"
      >
        <template #render="{ props }">
          <a
            v-bind="props"
            :href="tab.url"
            @click="interceptNavigation($event, () => shell.activateTab(tab.key))"
            >{{ tab.title }}</a
          >
        </template>
      </MenuItem>
    </MenuContent>
  </Menu>
</template>
