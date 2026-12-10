<script setup lang="ts">
/**
 * 表单的日期 / 时间 / 日期时间控件（Angular `rxdb-form-date-field` / React `FormDateField` 的 Vue 对应）。
 *
 * 纯日期是 ui-sdk DatePicker（可输入、可从日历选），纯时间是 TimeInput（24 小时制分段输入），
 * 日期时间两者并排。值按 `@aiao/rxdb-model` 的日期值约定读写，组件只保存两段值的本地状态：
 * 日期时间先输了时刻、还没有日期时，存储值仍是 `null`，时刻不能因回显而丢失。
 */
import { readDateFieldParts, writeDateFieldParts, type DateFieldDisplay, type DateFieldParts } from '@aiao/rxdb-model';
import { CalendarDays, ChevronLeft, ChevronRight } from '@lucide/vue';
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger
} from '@ui-sdk/vue/date-picker';
import { TimeInput } from '@ui-sdk/vue/time-input';
import { ref, watch } from 'vue';
import { useModelI18n } from '../i18n';

const props = withDefaults(
  defineProps<{
    /** 字段显示方式：纯日期、纯时间或日期时间。 */
    display: DateFieldDisplay;
    /** 读屏名称（字段显示名）。 */
    label: string;
    /** 存储的值：ISO 字符串、`Date`、时间戳或空。 */
    value: unknown;
    /** 字段错误提示的 id；有值时控件标为无效并指向它。 */
    errorId?: string;
    /** 是否禁用。 */
    disabled?: boolean;
  }>(),
  { errorId: undefined, disabled: false }
);
const emit = defineEmits<{ valueChange: [value: string | null] }>();
const { t, locale } = useModelI18n();

const DAY_CLASS = [
  'rounded-field size-8 cursor-pointer text-center text-sm',
  'hover:bg-base-200 data-[today]:font-bold data-[outside]:opacity-40',
  'data-[selected]:bg-primary data-[selected]:text-primary-content',
  'data-[disabled]:cursor-default data-[disabled]:opacity-30 data-[unavailable]:line-through'
].join(' ');

const TIME_CLASS =
  'input w-28 gap-0 [&_[data-slot=time-input-segment]]:w-[2ch] [&_[data-slot=time-input-segment]]:flex-none [&_[data-slot=time-input-segment]]:bg-transparent [&_[data-slot=time-input-segment]]:text-center [&_[data-slot=time-input-segment]]:outline-none [&_[data-slot=time-input-segment]:focus]:bg-base-200';

const parts = ref<DateFieldParts>(readDateFieldParts(props.value, props.display));
// 外部值变了且不是本组件刚写出的值时，按新值回显
watch(
  () => props.value,
  (value, previous) => {
    if (writeDateFieldParts(parts.value, props.display, previous) !== value) {
      parts.value = readDateFieldParts(value, props.display);
    }
  }
);

const update = (next: DateFieldParts): void => {
  parts.value = next;
  emit('valueChange', writeDateFieldParts(next, props.display, props.value));
};
</script>

<template>
  <div
    class="flex w-full min-w-0 items-center gap-2"
    :data-rxdb-date-display="display"
  >
    <DatePicker
      v-if="display !== 'time'"
      class="flex min-w-0 flex-1"
      :value="parts.date"
      :locale="locale"
      :disabled="disabled"
      @value-change="(date: string | null) => update({ ...parts, date })"
    >
      <div class="input flex min-w-0 flex-1 items-center gap-1 pe-1">
        <DatePickerInput
          class="min-w-0 grow"
          :aria-label="label"
          :aria-invalid="errorId ? true : undefined"
          :aria-describedby="errorId"
        />
        <DatePickerTrigger
          class="btn btn-ghost btn-xs btn-square"
          :aria-label="t('form.date.open')"
        >
          <CalendarDays
            aria-hidden="true"
            :size="16"
          />
        </DatePickerTrigger>
      </div>
      <DatePickerContent class="bg-base-100 rounded-box border-base-300 z-50 border p-3 shadow-xl">
        <div class="mb-2 flex items-center justify-between gap-2">
          <CalendarPrevious
            class="btn btn-ghost btn-xs btn-square"
            :aria-label="t('form.date.previousMonth')"
          >
            <ChevronLeft
              aria-hidden="true"
              :size="16"
            />
          </CalendarPrevious>
          <CalendarHeading class="text-sm font-semibold" />
          <CalendarNext
            class="btn btn-ghost btn-xs btn-square"
            :aria-label="t('form.date.nextMonth')"
          >
            <ChevronRight
              aria-hidden="true"
              :size="16"
            />
          </CalendarNext>
        </div>
        <CalendarGrid class="border-separate border-spacing-0.5">
          <CalendarWeekdays v-slot="{ index }">
            <CalendarWeekday
              class="text-base-content/60 size-8 text-xs font-normal"
              :index="index"
            />
          </CalendarWeekdays>
          <CalendarWeeks v-slot="{ cell }">
            <CalendarDay
              :class="DAY_CLASS"
              :value="cell.date"
            />
          </CalendarWeeks>
        </CalendarGrid>
      </DatePickerContent>
    </DatePicker>
    <TimeInput
      v-if="display !== 'date'"
      :class="TIME_CLASS"
      :aria-label="label"
      :aria-invalid="errorId ? true : undefined"
      :aria-describedby="errorId"
      :disabled="disabled"
      :hour-cycle="24"
      :locale="locale"
      :value="parts.time"
      @value-change="(time: string | null) => update({ ...parts, time })"
    />
  </div>
</template>
