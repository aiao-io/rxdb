<script setup lang="ts">
import { getEntityMetadata } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-vue';
import { buildFormFields } from '@aiao/rxdb-model';
import { EntityCreateDialog } from '@aiao/rxdb-model-vue';
import { Button } from '@ui-sdk/vue/button';
import { ref } from 'vue';
import { AssetCategory } from '../entities/asset-entities';

const { select } = defineProps<{ select: (id: string) => void }>();
const { t } = useI18n();
const open = ref(false);
const metadata = getEntityMetadata(AssetCategory);
const data = { metadata, formFields: buildFormFields(metadata, 'create'), formData: {} };
</script>

<template>
  <Button
    class="btn btn-outline shrink-0 whitespace-nowrap"
    @click="open = true"
  >
    {{ t('asset.category.create') }}
  </Button>
  <EntityCreateDialog
    v-if="open"
    :data="data"
    @closed="open = false"
    @form-created="select"
  />
</template>
