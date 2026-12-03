<script setup lang="ts">
/**
 * 工作台实体页的空态（ADMIN-US-240 AC#2）：该实体一条记录都没有时在列表上方写明还没有记录；编辑者写明用列表的「+ 新增」录入，
 * 只读成员写明有编辑权的成员可以添加（「从本机数据导入…」随 D-28 移除）。判定见 `spaceEmptyState()`。
 * 换实体时由页面重建（计数随实体建立）。
 */
import type { EntityType } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { useCount } from '@aiao/rxdb-vue';
import { spaceEmptyState, type ShellLocation } from '@rxdb-admin-template/collaboration/auth';
import { computed } from 'vue';

const props = defineProps<{
  /** 当前实体 */
  entity: EntityType;
  /** 外壳的位置信号（工作台） */
  here: ShellLocation;
}>();
const { t } = useI18n();
// 不带条件的计数：因筛选而没有结果时不算空
const count = useCount(props.entity, { where: { combinator: 'and', rules: [] } });
const empty = computed(() => spaceEmptyState(props.here, count.hasValue ? count.value : null));
</script>
<template>
  <div
    v-if="empty"
    class="alert alert-soft mx-4 mt-2 flex flex-wrap items-center text-sm"
    role="status"
    data-testid="space-empty-state"
    ><span class="font-medium">{{ t('space.emptyTitle') }}</span
    ><span>{{ t(empty.canAdd ? 'space.emptyAdd' : 'space.emptyReadonly') }}</span></div
  >
</template>
