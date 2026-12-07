<script setup lang="ts">
import { AdminShellProvider } from '@aiao/rxio-admin-vue';
import { provideI18n } from '@aiao/rxio-i18n-vue';
import { provideRxDB } from '@aiao/rxio-vue';
import AppLayout from './app-layout.vue';
import setupRxdb from './rxio/setup_rxio';
import { workbenchShell } from './shell/workbench-shell';
provideRxDB(setupRxdb());
provideI18n(workbenchShell.i18n);
</script>
<template>
  <AdminShellProvider :shell="workbenchShell"><AppLayout /></AdminShellProvider>
</template>
