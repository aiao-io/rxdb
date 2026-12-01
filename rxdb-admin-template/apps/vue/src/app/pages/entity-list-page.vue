<script setup lang="ts">
/**
 * 实体列表页：路由参数命名的实体经 rxdb-model 的 `EntityList` 渲染，未注册或不可见的实体给出失败态。
 *
 * 空间子树里（ADMIN-US-238）同一个页面读写空间库：未保存状态报给协作界面（拦下推送、切换与离开空间，离开页面前提示），
 * 根元素带 `data-unsaved-input`；授权已知且没有编辑权时，列表上方常驻一句只读说明。
 */
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { EntityList } from '@aiao/rxdb-model-vue';
import { useRxDB } from '@aiao/rxdb-vue';
import {
  parseSpacePath,
  reportSpaceUnsaved,
  roleLabel,
  sameSpace,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { computed, onUnmounted, ref, shallowRef } from 'vue';
import { useRoute } from 'vue-router';
import { findWorkbenchEntity } from '../entities/entity-registry';
const db = useRxDB();
const { t } = useI18n();
const route = useRoute();
const namespace = computed(() => String(route.params['namespace'] ?? ''));
const name = computed(() => String(route.params['name'] ?? ''));
const found = computed(() => findWorkbenchEntity(db.config.entities, namespace.value, name.value));
const inSpace = computed(() => parseSpacePath(route.path));
const here = shallowRef(shellLocation.value);
const stopHere = shellLocation.subscribe(() => {
  here.value = shellLocation.value;
});
const dirty = ref(false);
/** 授权已知（有角色）且没有编辑权时的角色：常驻只读说明；授权未知时由实体列表的「还没取到授权」提示条负责。 */
const readonly = computed(() => {
  const space = inSpace.value;
  const current = here.value;
  if (!space || current.kind !== 'space' || !sameSpace(current, space.space) || !current.role) return null;
  return current.permissions.includes('edit') ? null : current.role;
});
const report = (value: boolean) => {
  dirty.value = value;
  if (inSpace.value) reportSpaceUnsaved(value);
};
onUnmounted(() => {
  stopHere();
  // 离开这个页面：未保存的输入随页面一起作废
  if (inSpace.value) reportSpaceUnsaved(false);
});
</script>
<template>
  <div
    v-if="found"
    class="page-host"
    :data-unsaved-input="inSpace && dirty ? 'true' : undefined"
    ><p
      v-if="readonly"
      class="alert alert-info alert-soft mx-4 mt-2 text-sm"
      role="status"
      data-testid="space-entity-readonly"
      >{{ t('space.entityReadonly', { role: t(`collaboration.${roleLabel(readonly)}`) }) }}</p
    ><EntityList
      :key="`${namespace}/${name}`"
      :namespace="namespace"
      :name="name"
      @dirty-change="report"
  /></div>
  <div
    v-else
    class="page-host items-center justify-center gap-2 p-8"
    data-testid="entity-load-failed"
    role="alert"
    ><span class="text-error font-semibold">{{ t('entity.loadFailed') }}</span
    ><span>{{ t('entity.notFound', { namespace, name }) }}</span></div
  >
</template>
