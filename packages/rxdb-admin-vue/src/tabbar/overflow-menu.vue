<script setup lang="ts">
import type { TabItem } from '@aiao/rxdb-admin';
import { ChevronDown as ChevronDownIcon } from '@lucide/vue';
import { useAdminText } from '../context.js';
import { interceptNavigation } from '../layout/intercept-navigation.js';

/**
 * 「更多页签」下拉：列出页签栏里没有完整显示出来的页签，按页签顺序；没有可列出的页签时不渲染。
 */
defineProps<{
  /** 没有完整显示的页签。 */
  tabs: readonly TabItem[];
}>();

const emit = defineEmits<{
  /** 选中了一个页签。 */
  select: [key: string];
}>();

const t = useAdminText();
</script>

<template>
  <div
    v-if="tabs.length > 0"
    class="dropdown dropdown-end shrink-0"
  >
    <button
      type="button"
      tabindex="0"
      class="btn btn-ghost btn-xs btn-square"
      :aria-label="t('tabbar.overflow')"
      aria-haspopup="menu"
      data-testid="admin-tab-overflow"
    >
      <ChevronDownIcon :size="14" />
    </button>
    <ul
      tabindex="0"
      class="dropdown-content menu menu-sm bg-base-100 rounded-box z-50 max-h-72 w-56 overflow-y-auto p-1 shadow"
    >
      <li
        v-for="tab in tabs"
        :key="tab.key"
      >
        <a
          :href="tab.url"
          @click="interceptNavigation($event, () => emit('select', tab.key))"
          >{{ tab.title }}</a
        >
      </li>
    </ul>
  </div>
</template>
