import { ListViewSettingsController, moveListViewItem, type ListViewField, type ListViewState } from '@aiao/rxdb-model';
import { Popover, PopoverContent, PopoverTrigger } from '@ui-sdk/react/popover';
import { Switch, SwitchThumb } from '@ui-sdk/react/switch';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { FormSelect } from '../entity-form/form-select.js';
import { useModelI18n } from '../i18n.js';

interface Props {
  fields: ListViewField[];
  value: ListViewState;
  onChange: (value: ListViewState) => void;
}

const PANEL =
  'border-base-300 bg-base-100 m-0 w-80 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-lg border p-3 shadow-xl';

export function ListViewSettings({ fields, value, onChange }: Props) {
  const { t } = useModelI18n();

  const drag = useRef<ListViewSettingsController>(null);
  const [fieldsPanel, setFieldsPanel] = useState<HTMLDivElement | null>(null);
  const fieldsForDrag = useEffectEvent(() => fields.map(field => field.field));
  const reorder = useEffectEvent((order: string[]) => onChange({ ...value, fieldOrder: order }));
  useEffect(() => {
    if (!fieldsPanel) return;
    const controller = new ListViewSettingsController(fieldsPanel, {
      fields: fieldsForDrag,
      onReorder: reorder,
      positionPopover: false
    });
    drag.current = controller;
    return () => {
      controller.dispose();
      drag.current = null;
    };
  }, [fieldsPanel]);
  const change = (patch: Partial<ListViewState>) => onChange({ ...value, ...patch });
  const visibleCount = fields.filter(field => !value.hiddenFields.includes(field.field)).length;
  const fieldOptions = fields
    .filter(field => field.sortable)
    .map(field => ({ value: field.field, label: field.title }));
  const available = fieldOptions.filter(option => !value.sorts.some(sort => sort.field === option.value));
  const directions = [
    { value: 'asc', label: t('text.ca715c0d8d') },
    { value: 'desc', label: t('text.4b77c35468') }
  ];
  return (
    <div className='flex shrink-0 items-center gap-1' aria-label={t('text.6b86260762')}>
      <Popover
        onOpenChange={open => {
          if (!open) drag.current?.cancelDrag();
        }}
      >
        <PopoverTrigger type='button' className='btn btn-ghost btn-sm'>
          {t('text.1d83b16aa6')}
        </PopoverTrigger>
        <PopoverContent
          ref={setFieldsPanel}
          className={PANEL}
          sideOffset={4}
          data-list-view-popover
          aria-label={t('text.084463effd')}
        >
          <p className='mb-2 text-xs opacity-60'>{t('text.d6e9f3d96d')}</p>
          <div data-list-view-fields>
            {fields.map(field => (
              <div
                className='border-base-300 data-[drop-target=true]:border-primary flex h-10 items-center gap-2 border-b-2 border-transparent data-[dragging]:opacity-40'
                data-list-view-field
                key={field.field}
              >
                <button
                  type='button'
                  className='btn btn-ghost btn-xs cursor-grab touch-none active:cursor-grabbing'
                  data-list-view-drag={field.field}
                  aria-label={t('text.f514f3563c', { p0: field.title })}
                  title={t('text.ed04121b89')}
                >
                  <span aria-hidden='true'>⠿</span>
                </button>
                <label className='flex min-w-0 flex-1 items-center justify-between gap-3 text-sm'>
                  <span className='truncate'>{field.title}</span>
                  <Switch
                    className='border-base-300 aria-checked:border-primary aria-checked:bg-primary bg-base-300 flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border px-0.5 disabled:cursor-not-allowed disabled:opacity-50'
                    aria-label={t('text.b79914c1ca', { p0: field.title })}
                    checked={!value.hiddenFields.includes(field.field)}
                    disabled={visibleCount === 1 && !value.hiddenFields.includes(field.field)}
                    onCheckedChange={checked =>
                      change({
                        hiddenFields:
                          checked ?
                            value.hiddenFields.filter(name => name !== field.field)
                          : [...value.hiddenFields, field.field]
                      })
                    }
                  >
                    <SwitchThumb className='bg-base-100 size-2.5 rounded-full data-[checked]:translate-x-3' />
                  </Switch>
                </label>
              </div>
            ))}
          </div>
          <button
            type='button'
            className='btn btn-ghost btn-sm mt-2'
            onClick={() => change({ fieldOrder: [], hiddenFields: [] })}
          >
            {t('text.7879eb052a')}
          </button>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger type='button' className={`btn btn-ghost btn-sm ${value.sorts.length ? 'btn-active' : ''}`}>
          {t('text.a96c9a8541')}
          {value.sorts.length ? ` ${value.sorts.length}` : ''}
        </PopoverTrigger>
        <PopoverContent className={PANEL} sideOffset={4} data-list-view-popover aria-label={t('text.71b3e13c24')}>
          <p className='mb-2 text-xs opacity-60'>{t('text.4562165f63')}</p>
          {value.sorts.map((sort, index) => {
            const title = fields.find(field => field.field === sort.field)?.title ?? sort.field;
            return (
              <div className='mb-2 flex items-center gap-1' key={sort.field}>
                <span className='min-w-0 flex-1 truncate text-sm'>
                  {index + 1}. {title}
                </span>
                <FormSelect
                  label={t('text.826e3ac40e', { p0: title })}
                  options={directions}
                  placeholder={t('text.ca715c0d8d')}
                  triggerClass='select select-xs w-20 shrink-0 text-start'
                  value={sort.sort}
                  onChange={direction =>
                    change({
                      sorts: value.sorts.map(item =>
                        item.field === sort.field ? { ...item, sort: direction as 'asc' | 'desc' } : item
                      )
                    })
                  }
                />
                <button
                  type='button'
                  className='btn btn-ghost btn-xs'
                  aria-label={t('text.64105f43ad', { p0: title })}
                  disabled={index === 0}
                  onClick={() => change({ sorts: moveListViewItem(value.sorts, index, -1) })}
                >
                  ↑
                </button>
                <button
                  type='button'
                  className='btn btn-ghost btn-xs'
                  aria-label={t('text.30fdff6ce3', { p0: title })}
                  disabled={index === value.sorts.length - 1}
                  onClick={() => change({ sorts: moveListViewItem(value.sorts, index, 1) })}
                >
                  ↓
                </button>
                <button
                  type='button'
                  className='btn btn-ghost btn-xs'
                  aria-label={t('text.400dd902e6', { p0: title })}
                  onClick={() => change({ sorts: value.sorts.filter(item => item.field !== sort.field) })}
                >
                  ×
                </button>
              </div>
            );
          })}
          <FormSelect
            disabled={!available.length}
            label={t('text.e14e86ebc3')}
            options={available}
            placeholder={t('text.e14e86ebc3')}
            triggerClass='select select-sm w-full min-w-0 text-start'
            value=''
            onChange={field => change({ sorts: [...value.sorts, { field, sort: 'asc' }] })}
          />
          <button
            type='button'
            className='btn btn-ghost btn-sm mt-2'
            disabled={!value.sorts.length}
            onClick={() => change({ sorts: [] })}
          >
            {t('text.cdf8bcd4bf')}
          </button>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger type='button' className={`btn btn-ghost btn-sm ${value.groupBy ? 'btn-active' : ''}`}>
          {t('text.399ee69347')}
          {value.groupBy ? ' 1' : ''}
        </PopoverTrigger>
        <PopoverContent className={PANEL} sideOffset={4} data-list-view-popover aria-label={t('text.0dbd9be387')}>
          <div className='mb-2 text-sm'>
            {t('text.d9c96ad4bd')}
            <FormSelect
              allowEmpty
              label={t('text.d9c96ad4bd')}
              options={fieldOptions}
              placeholder={t('text.fcd40ee3f0')}
              triggerClass='select select-sm mt-2 w-full min-w-0 text-start'
              value={value.groupBy ?? ''}
              onChange={field => change({ groupBy: field || null })}
            />
          </div>
          <p className='text-xs opacity-60'>{t('text.02e429a961')}</p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
