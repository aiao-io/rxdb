<script setup lang="ts">
/**
 * 空间列表页 `/s` 与空间子树 `/s/:space/…`（ADMIN-US-237）：一个宿主挂协作界面，空间、分区与变更请求来自地址
 * （经协作包的路由桥）；子树里的段不在路由清单里时替换成第一段。
 */
import { workbenchShell } from '../shell/workbench-shell';

import { mountCollaboration, readAnonymousRecords, SpaceRouteBridge } from '@rxdb-admin-template/collaboration';
import { authSession } from '@rxdb-admin-template/collaboration/auth';
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loginUrl } from '../shell/auth-gate';
import { ENTITIES } from '../entities/workbench-entities';
import { collaborationLabels } from '../entities/collaboration-labels';
import setupRxdb from '../rxdb/setup_rxdb';
import { createTeamDatabase } from '../rxdb/team-database';
import { renderTeamEditor } from './team-editor-renderer';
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
      renderEditor: renderTeamEditor,
      route: bridge
    });
});
onUnmounted(() => dispose?.());
</script>
<template><div ref="host"></div></template>
