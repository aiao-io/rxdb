/**
 * @fileoverview 表单的日期 / 时间 / 日期时间控件（Angular `rxdb-form-date-field` 的 React 对应）。
 *
 * 纯日期是 ui-sdk DatePicker（可输入、可从日历选），纯时间是 TimeInput（24 小时制分段输入），
 * 日期时间两者并排。值按 `@aiao/rxdb-model` 的日期值约定读写，组件只保存两段值的本地状态：
 * 日期时间先输了时刻、还没有日期时，存储值仍是 `null`，时刻不能因回显而丢失。
 *
 * @module entity-form/form-date-field
 */
import { readDateFieldParts, writeDateFieldParts, type DateFieldDisplay, type DateFieldParts } from '@aiao/rxdb-model';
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
} from '@ui-sdk/react/date-picker';
import { TimeInput } from '@ui-sdk/react/time-input';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type JSX } from 'react';
import { useModelI18n } from '../i18n.js';

/** {@link FormDateField} 的 props。 */
export interface FormDateFieldProps {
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
  /** 值变化：符合日期值约定的 ISO 时刻，或 `null`。 */
  onChange: (value: string | null) => void;
}

const DAY_CLASS = [
  'rounded-field size-8 cursor-pointer text-center text-sm',
  'hover:bg-base-200 data-[today]:font-bold data-[outside]:opacity-40',
  'data-[selected]:bg-primary data-[selected]:text-primary-content',
  'data-[disabled]:cursor-default data-[disabled]:opacity-30 data-[unavailable]:line-through'
].join(' ');

const TIME_CLASS =
  'input w-28 gap-0 [&_[data-slot=time-input-segment]]:w-[2ch] [&_[data-slot=time-input-segment]]:flex-none [&_[data-slot=time-input-segment]]:bg-transparent [&_[data-slot=time-input-segment]]:text-center [&_[data-slot=time-input-segment]]:outline-none [&_[data-slot=time-input-segment]:focus]:bg-base-200';

/**
 * 表单的日期 / 时间 / 日期时间控件。
 *
 * @param props 见 {@link FormDateFieldProps}
 */
export function FormDateField({ display, label, value, errorId, disabled, onChange }: FormDateFieldProps): JSX.Element {
  const { t, locale } = useModelI18n();
  const [parts, setParts] = useState<DateFieldParts>(() => readDateFieldParts(value, display));
  const [seed, setSeed] = useState<unknown>(value);
  // 外部值变了且不是本组件刚写出的值时，按新值回显（渲染期派生，等价 Angular linkedSignal）
  if (!Object.is(seed, value)) {
    setSeed(value);
    if (writeDateFieldParts(parts, display, seed) !== value) setParts(readDateFieldParts(value, display));
  }

  const update = (next: DateFieldParts): void => {
    setParts(next);
    onChange(writeDateFieldParts(next, display, value));
  };
  const errorAttributes = { 'aria-invalid': errorId ? true : undefined, 'aria-describedby': errorId };

  const datePicker =
    display === 'time' ? null : (
      <DatePicker
        className='flex min-w-0 flex-1'
        value={parts.date}
        locale={locale}
        disabled={disabled}
        onValueChange={date => update({ ...parts, date })}
      >
        <div className='input flex min-w-0 flex-1 items-center gap-1 pe-1'>
          <DatePickerInput {...errorAttributes} aria-label={label} className='min-w-0 grow' />
          <DatePickerTrigger aria-label={t('form.date.open')} className='btn btn-ghost btn-xs btn-square'>
            <CalendarDays aria-hidden='true' size={16} />
          </DatePickerTrigger>
        </div>
        <DatePickerContent className='bg-base-100 rounded-box border-base-300 z-50 border p-3 shadow-xl'>
          <div className='mb-2 flex items-center justify-between gap-2'>
            <CalendarPrevious aria-label={t('form.date.previousMonth')} className='btn btn-ghost btn-xs btn-square'>
              <ChevronLeft aria-hidden='true' size={16} />
            </CalendarPrevious>
            <CalendarHeading className='text-sm font-semibold' />
            <CalendarNext aria-label={t('form.date.nextMonth')} className='btn btn-ghost btn-xs btn-square'>
              <ChevronRight aria-hidden='true' size={16} />
            </CalendarNext>
          </div>
          <CalendarGrid className='border-separate border-spacing-0.5'>
            <CalendarWeekdays>
              {index => <CalendarWeekday index={index} className='text-base-content/60 size-8 text-xs font-normal' />}
            </CalendarWeekdays>
            <CalendarWeeks>{cell => <CalendarDay value={cell.date} className={DAY_CLASS} />}</CalendarWeeks>
          </CalendarGrid>
        </DatePickerContent>
      </DatePicker>
    );

  const timeInput =
    display === 'date' ? null : (
      <TimeInput
        {...errorAttributes}
        aria-label={label}
        className={TIME_CLASS}
        disabled={disabled}
        hourCycle={24}
        locale={locale}
        value={parts.time}
        onValueChange={time => update({ ...parts, time })}
      />
    );

  return (
    <div className='flex w-full min-w-0 items-center gap-2' data-rxdb-date-display={display}>
      {datePicker}
      {timeInput}
    </div>
  );
}
