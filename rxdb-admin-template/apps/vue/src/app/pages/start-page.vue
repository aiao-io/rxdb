<script setup lang="ts">
/** 本机数据（未同步）的开始页 `/local`（ADMIN-US-237）：首次操作前提供录入与恢复入口，避免空的本机库提前初始化。 */
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { localDataPath } from '@rxdb-admin-template/collaboration/auth';
import { RouterLink } from 'vue-router';
const { t } = useI18n();
</script>
<template>
  <div class="page-host items-center justify-center gap-5 overflow-auto p-6">
    <h2 class="text-xl font-semibold">{{ t('start.title') }}</h2>
    <p class="max-w-md text-center text-sm">{{ t('start.description') }}</p>
    <div class="flex flex-wrap justify-center gap-3">
      <RouterLink
        class="btn btn-primary"
        :to="localDataPath('entities')"
        >{{ t('start.open') }}</RouterLink
      >
      <RouterLink
        class="btn btn-outline"
        :to="localDataPath('backup')"
        >{{ t('start.restore') }}</RouterLink
      >
    </div>
    <p class="max-w-md text-center text-sm opacity-70">{{ t('start.warning') }}</p>
  </div>
</template>
