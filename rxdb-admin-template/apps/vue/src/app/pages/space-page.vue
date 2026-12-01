<script setup lang="ts">
/**
 * 空间列表页 `/s` 与空间子树 `/s/:space/…`（ADMIN-US-237）：一个宿主挂协作界面，空间、分区与变更请求来自地址
 * （经协作包的路由桥）；子树里的段不在路由清单里时替换成第一段。
 *
 * 实体页（ADMIN-US-238）：协作界面只渲染上方的上下文区，下面的路由出口在 `space-database.vue` 里，它提供空间库，
 * 本机数据同一套实体壳与列表页读写空间库。
 */
import { workbenchShell } from '../shell/workbench-shell';

import type { RxDB } from '@aiao/rxdb';
import {
  defaultSyncWorkbench,
  mountCollaboration,
  readAnonymousRecords,
  SpaceRouteBridge
} from '@rxdb-admin-template/collaboration';
import { authSession, spaceRouteOf } from '@rxdb-admin-template/collaboration/auth';
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loginUrl } from '../shell/auth-gate';
import { ENTITIES } from '../entities/workbench-entities';
import { collaborationLabels } from '../entities/collaboration-labels';
import setupRxdb from '../rxdb/setup_rxdb';
import { createTeamDatabase } from '../rxdb/team-database';
import SpaceDatabase from './space-database.vue';
const host = useTemplateRef<HTMLDivElement>('host');
const route = useRoute();
const router = useRouter();
const bridge = new SpaceRouteBridge(route.path, (path, replace) => {
  void (replace ? router.replace(path) : router.push(path));
});
watch(
  () => route.path,
  path => bridge.follow(path),
  { immediate: true }
);
const workbench = defaultSyncWorkbench();
const database = shallowRef<RxDB | undefined>(workbench.spaceDatabase);
const blocked = shallowRef(false);
const follow = () => {
  database.value = workbench.spaceDatabase;
  blocked.value = workbench.access.can('edit') && !workbench.branchOpen;
};
const unsubscribe = workbench.subscribe(follow);
/** 库实例的页面键：换空间或重新打开空间库之后，实体页整体重建（ADMIN-US-237）。 */
const keys = new WeakMap<RxDB, number>();
let nextKey = 0;
const keyOf = (value: RxDB) => {
  let key = keys.get(value);
  if (key === undefined) {
    key = ++nextKey;
    keys.set(value, key);
  }
  return key;
};
const entities = computed(() => spaceRouteOf(route.path).location.section === 'entities');
let dispose: (() => void) | undefined;
onMounted(() => {
  if (host.value)
    dispose = mountCollaboration(host.value, {
      session: authSession(),
      signIn: () => workbenchShell.navigate(loginUrl(window.location.pathname)),
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      importAnonymous: schema => readAnonymousRecords(setupRxdb(), ENTITIES, schema),
      labels: collaborationLabels,
      createTeamDatabase,
      route: bridge
    });
  follow();
});
onUnmounted(() => {
  unsubscribe();
  dispose?.();
});
</script>
<template>
  <div
    class="flex min-h-0 flex-1 flex-col"
    data-testid="space-page"
    ><div ref="host"></div
    ><SpaceDatabase
      v-if="entities && database"
      :key="keyOf(database)"
      :database="database"
      :blocked="blocked"
  /></div>
</template>
