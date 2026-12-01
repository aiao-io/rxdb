<script setup lang="ts">
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { useRxDB } from '@aiao/rxdb-vue';
import { watchEffect } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import { parseSpacePath, spacePath } from '@rxdb-admin-template/collaboration/auth';
import { visibleEntityEntries } from '../entities/entity-registry';
const { t } = useI18n();
const entries = visibleEntityEntries(useRxDB().config.entities);
const route = useRoute();
const router = useRouter();
/** 实体页的基地址（ADMIN-US-238）：本机数据是 `/entities`，空间子树里是 `/s/<空间标识>/entities`。 */
const base = () => {
  const inSpace = parseSpacePath(route.path);
  return inSpace ? spacePath(inSpace.space, 'entities') : '/entities';
};
watchEffect(() => {
  const first = entries[0];
  if (!route.params['namespace'] && first) void router.replace(`${base()}/${first.namespace}/${first.name}`);
});
</script>
<template>
  <div
    class="page-host"
    data-testid="entity-shell"
    ><div
      v-if="entries.length === 0"
      role="alert"
      >{{ t('entity.none') }}</div
    ><RouterView
  /></div>
</template>
