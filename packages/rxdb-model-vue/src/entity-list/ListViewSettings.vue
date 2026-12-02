<script setup lang="ts">
const { t } = useModelI18n();

import { useModelI18n } from '../i18n';

import { ListViewSettingsController, moveListViewItem, type ListViewField, type ListViewState } from '@aiao/rxdb-model';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/vue/popover';
import { Switch, SwitchThumb } from '@ui-sdk/vue/switch';
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue';

const props = defineProps<{ fields: ListViewField[]; value: ListViewState }>();
const emit = defineEmits<{ change: [value: ListViewState] }>();
const panel =
  'border-base-300 bg-base-100 m-0 w-80 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-lg border p-3 shadow-xl';
const settings = useTemplateRef<HTMLElement>('settings');
let controller: ListViewSettingsController | undefined;
onMounted(() => {
  controller = new ListViewSettingsController(settings.value!, {
    fields: () => props.fields.map(field => field.field),
    onReorder: fieldOrder => change({ fieldOrder }),
    positionPopover: false
  });
});
onBeforeUnmount(() => controller?.dispose());
const visibleCount = computed(
  () => props.fields.filter(field => !props.value.hiddenFields.includes(field.field)).length
);
const available = computed(() =>
  props.fields.filter(field => field.sortable && !props.value.sorts.some(sort => sort.field === field.field))
);
const sortable = computed(() => props.fields.filter(field => field.sortable));
const change = (patch: Partial<ListViewState>) => emit('change', { ...props.value, ...patch });
const titleOf = (field: string) => props.fields.find(item => item.field === field)?.title ?? field;
const closeFields = (open: boolean) => {
  if (!open) controller?.cancelDrag();
};
const toggleField = (field: string, checked: boolean) =>
  change({
    hiddenFields:
      checked ? props.value.hiddenFields.filter(name => name !== field) : [...props.value.hiddenFields, field]
  });
const sortDirection = (field: string, event: Event) =>
  change({
    sorts: props.value.sorts.map(sort =>
      sort.field === field ? { ...sort, sort: (event.target as HTMLSelectElement).value as 'asc' | 'desc' } : sort
    )
  });
const moveSort = (index: number, direction: -1 | 1) =>
  change({ sorts: moveListViewItem(props.value.sorts, index, direction) });
const removeSort = (field: string) => change({ sorts: props.value.sorts.filter(sort => sort.field !== field) });
const addSort = (event: Event) => {
  const select = event.target as HTMLSelectElement;
  if (select.value) change({ sorts: [...props.value.sorts, { field: select.value, sort: 'asc' }] });
  select.value = '';
};
const group = (event: Event) => change({ groupBy: (event.target as HTMLSelectElement).value || null });
</script>

<template>
  <div
    ref="settings"
    class="flex shrink-0 items-center gap-1"
    :aria-label="t('text.6b86260762')"
  >
    <Popover @open-change="closeFields">
      <PopoverTrigger
        type="button"
        class="btn btn-ghost btn-sm"
        >{{ t('text.1d83b16aa6') }}</PopoverTrigger
      >
      <PopoverContent
        :class="panel"
        :side-offset="4"
        data-list-view-popover
        :aria-label="t('text.084463effd')"
      >
        <p class="mb-2 text-xs opacity-60">{{ t('text.d6e9f3d96d') }}</p>
        <div data-list-view-fields>
          <div
            v-for="field in fields"
            :key="field.field"
            class="border-base-300 data-[drop-target=true]:border-primary flex h-10 items-center gap-2 border-b-2 border-transparent data-[dragging]:opacity-40"
            data-list-view-field
          >
            <button
              type="button"
              class="btn btn-ghost btn-xs cursor-grab touch-none active:cursor-grabbing"
              :data-list-view-drag="field.field"
              :aria-label="t('text.f514f3563c', { p0: field.title })"
              :title="t('text.ed04121b89')"
              ><span aria-hidden="true">⠿</span></button
            >
            <label class="flex min-w-0 flex-1 items-center justify-between gap-3 text-sm">
              <span class="truncate">{{ field.title }}</span>
              <Switch
                class="border-base-300 aria-checked:border-primary aria-checked:bg-primary bg-base-300 flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border px-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                :aria-label="t('text.b79914c1ca', { p0: field.title })"
                :checked="!value.hiddenFields.includes(field.field)"
                :disabled="visibleCount === 1 && !value.hiddenFields.includes(field.field)"
                @checked-change="toggleField(field.field, $event)"
                ><SwitchThumb class="bg-base-100 size-2.5 rounded-full data-[checked]:translate-x-3"
              /></Switch>
            </label>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-sm mt-2"
          @click="change({ fieldOrder: [], hiddenFields: [] })"
          >{{ t('text.7879eb052a') }}</button
        >
      </PopoverContent>
    </Popover>
    <Popover>
      <PopoverTrigger
        type="button"
        class="btn btn-ghost btn-sm"
        :class="{ 'btn-active': value.sorts.length }"
        >{{ t('text.5a02694e20', { p0: value.sorts.length ? ` ${value.sorts.length}` : '' }) }}</PopoverTrigger
      >
      <PopoverContent
        :class="panel"
        :side-offset="4"
        data-list-view-popover
        :aria-label="t('text.71b3e13c24')"
      >
        <p class="mb-2 text-xs opacity-60">{{ t('text.4562165f63') }}</p>
        <div
          v-for="(sort, index) in value.sorts"
          :key="sort.field"
          class="mb-2 flex items-center gap-1"
        >
          <span class="min-w-0 flex-1 truncate text-sm">{{ index + 1 }}. {{ titleOf(sort.field) }}</span>
          <select
            class="select select-xs w-20"
            :aria-label="t('text.826e3ac40e', { p0: titleOf(sort.field) })"
            :value="sort.sort"
            @change="sortDirection(sort.field, $event)"
          >
            <option value="asc">{{ t('text.ca715c0d8d') }}</option><option value="desc">{{
              t('text.4b77c35468')
            }}</option>
          </select>
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :aria-label="t('text.64105f43ad', { p0: titleOf(sort.field) })"
            :disabled="index === 0"
            @click="moveSort(index, -1)"
            >↑</button
          >
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :aria-label="t('text.30fdff6ce3', { p0: titleOf(sort.field) })"
            :disabled="index === value.sorts.length - 1"
            @click="moveSort(index, 1)"
            >↓</button
          >
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :aria-label="t('text.400dd902e6', { p0: titleOf(sort.field) })"
            @click="removeSort(sort.field)"
            >×</button
          >
        </div>
        <select
          class="select select-sm w-full"
          :aria-label="t('text.e14e86ebc3')"
          value=""
          :disabled="!available.length"
          @change="addSort"
        >
          <option value="">{{ t('text.e14e86ebc3') }}</option><option
            v-for="field in available"
            :key="field.field"
            :value="field.field"
            >{{ field.title }}</option
          >
        </select>
        <button
          type="button"
          class="btn btn-ghost btn-sm mt-2"
          :disabled="!value.sorts.length"
          @click="change({ sorts: [] })"
          >{{ t('text.cdf8bcd4bf') }}</button
        >
      </PopoverContent>
    </Popover>
    <Popover>
      <PopoverTrigger
        type="button"
        class="btn btn-ghost btn-sm"
        :class="{ 'btn-active': value.groupBy }"
        >{{ t('text.51cbff10d1', { p0: value.groupBy ? ' 1' : '' }) }}</PopoverTrigger
      >
      <PopoverContent
        :class="panel"
        :side-offset="4"
        data-list-view-popover
        :aria-label="t('text.0dbd9be387')"
      >
        <label class="mb-2 block text-sm"
          >{{ t('text.d9c96ad4bd') }}
          <select
            class="select select-sm mt-2 w-full"
            :aria-label="t('text.d9c96ad4bd')"
            :value="value.groupBy ?? ''"
            @change="group"
          >
            <option value="">{{ t('text.fcd40ee3f0') }}</option><option
              v-for="field in sortable"
              :key="field.field"
              :value="field.field"
              >{{ field.title }}</option
            >
          </select>
        </label>
        <p class="text-xs opacity-60">{{ t('text.02e429a961') }}</p>
      </PopoverContent>
    </Popover>
  </div>
</template>
