import { getEntityMetadata } from '@aiao/rxdb';
import {
  applyListViewColumns,
  buildListViewOrderBy,
  buildPropertyColumn,
  createListViewState,
  getListViewFields,
  moveListViewItem
} from '@aiao/rxdb-model';
import { button, element } from './elements.js';
import { dateTime } from './format.js';
import { icon } from './icons.js';
import type { OrderView } from './order-book.js';
import { AdminOrder, ORDER_MODEL } from './order-entities.js';
import { tx } from './translate.js';

type Field = (typeof ORDER_MODEL.columns)[number];
const metadata = getEntityMetadata(AdminOrder);
const columns = ORDER_MODEL.columns.map(field => {
  const property = metadata.propertyMap.get(field)!;
  return buildPropertyColumn({ field, title: property.displayName, type: property.type, readonly: true });
});
const searchable = ORDER_MODEL.columns.filter(field => {
  const property = metadata.propertyMap.get(field)!;
  return 'searchable' in property && property.searchable;
});
const panels = [
  ['fields', '字段', 'columns-3'],
  ['sort', '排序', 'arrow-down-up'],
  ['group', '分组', 'layers'],
  ['filter', '筛选', 'funnel']
] as const;
type Panel = (typeof panels)[number][0];
const labels = () => getListViewFields(columns).map(item => ({ ...item, title: tx(item.title) }));
const blank = () => ({ status: 'all', source: 'all', search: '' });

/** 模型列的展示值，查询和比较仍使用原始金额与时间。 */
export function orderCell(order: OrderView, field: Field): string {
  switch (field) {
    case 'source':
      return tx(ORDER_MODEL.source[order.source]);
    case 'status':
      return tx(ORDER_MODEL.status[order.status]);
    case 'amount':
      return order.amount.toFixed(2);
    case 'placedAt':
      return dateTime(order.placedAt);
    default:
      return order[field] ?? '—';
  }
}

/** 订单列表使用 rxdb-model 的视图设置，数据是订单簿合并未推送操作后的只读投影。 */
export class OrderList {
  readonly view = createListViewState();
  readonly redraw: () => void;
  panel: Panel | null = null;
  filter = blank();

  get fields(): Field[] {
    return applyListViewColumns(columns, this.view).map(column => column.field as Field);
  }

  get filtered(): boolean {
    return this.filter.status !== 'all' || this.filter.source !== 'all' || !!this.filter.search.trim();
  }

  constructor(redraw: () => void) {
    this.redraw = redraw;
  }

  records(orders: readonly OrderView[], emails: ReadonlyMap<string, string>): OrderView[] {
    const { status, source, search } = this.filter;
    const query = search.trim().toLowerCase();
    const result = orders
      .map(order => (emails.has(order.id) ? { ...order, customerEmail: emails.get(order.id)! } : order))
      .filter(
        order =>
          (status === 'all' || order.status === status) &&
          (source === 'all' || order.source === source) &&
          (!query || searchable.some(field => orderCell(order, field).toLowerCase().includes(query)))
      );
    if (!this.view.sorts.length && !this.view.groupBy) return result;
    const sorts = buildListViewOrderBy(
      { ...this.view, sorts: this.view.sorts.length ? this.view.sorts : [{ field: 'placedAt', sort: 'desc' }] },
      metadata
    );
    return result.sort((a, b) => {
      for (const rule of sorts) {
        const field = rule.field as Field | 'id';
        const left = a[field] ?? '';
        const right = b[field] ?? '';
        const delta =
          typeof left === 'number' && typeof right === 'number' ?
            left - right
          : String(left).localeCompare(String(right));
        if (delta) return rule.sort === 'asc' ? delta : -delta;
      }
      return 0;
    });
  }

  tools(): HTMLElement[] {
    const tools = panels.map(([key, label, glyph]) => {
      const toggle = button(
        label,
        () => {
          this.panel = this.panel === key ? null : key;
          this.redraw();
        },
        false,
        { icon: glyph, tone: 'ghost', testid: `orders-${key}` }
      );
      toggle.setAttribute('aria-expanded', String(this.panel === key));
      const active = {
        fields: this.view.hiddenFields.length,
        sort: this.view.sorts.length,
        group: this.view.groupBy,
        filter: this.filtered
      };
      toggle.classList.toggle('btn-active', this.panel === key || !!active[key]);
      return toggle;
    });
    if (this.filtered)
      tools.push(
        button(
          '清除筛选',
          () => {
            this.filter = blank();
            this.redraw();
          },
          false,
          { icon: 'x', tone: 'ghost', testid: 'orders-clear-filter' }
        )
      );
    return tools;
  }

  controls(): HTMLElement[] {
    if (!this.panel) return [];
    const box = element('div', '', 'flex flex-wrap items-center gap-3 border-b border-base-300 px-4 py-2 text-sm');
    if (this.panel === 'filter') this.#filters(box);
    if (this.panel === 'fields') this.#fields(box);
    if (this.panel === 'sort') this.#sort(box);
    if (this.panel === 'group')
      box.append(
        this.#select('分组', 'group-by', this.view.groupBy ?? '', [['', tx('不分组')], ...this.#options()], value => {
          this.view.groupBy = value || null;
        })
      );
    box.append(
      button(
        '关闭',
        () => {
          this.panel = null;
          this.redraw();
        },
        false,
        { tone: 'ghost', size: 'xs', icon: 'x', iconOnly: true, className: 'ml-auto' }
      )
    );
    return [box];
  }

  header(field: Field): HTMLTableCellElement {
    const title = tx(metadata.propertyMap.get(field)!.displayName!);
    const th = element('th', '', 'border-base-300 border-r px-3 py-0');
    th.dataset['field'] = field;
    const current = this.view.sorts.find(rule => rule.field === field)?.sort;
    const sort = button(
      title,
      () => {
        this.view.sorts = current === 'desc' ? [] : [{ field, sort: current ? 'desc' : 'asc' }];
        this.redraw();
      },
      false,
      { literal: true, testid: `orders-sort-${field}` }
    );
    sort.className = 'flex h-10 w-full items-center gap-1.5 text-left font-semibold';
    const indicator = icon(current ? 'arrow-left' : 'chevrons-up-down', current ? 'size-3.5' : 'size-3.5 opacity-40');
    if (current) indicator.classList.add(current === 'asc' ? 'rotate-90' : '-rotate-90');
    sort.append(indicator);
    th.setAttribute(
      'aria-sort',
      !current ? 'none'
      : current === 'asc' ? 'ascending'
      : 'descending'
    );
    th.append(sort);
    return th;
  }

  #options(): [string, string][] {
    return labels()
      .filter(item => item.sortable)
      .map(item => [item.field, item.title]);
  }

  #select(title: string, key: string, value: string, options: [string, string][], apply: (next: string) => void) {
    const label = element('label', title, 'flex items-center gap-2');
    const select = element('select', '', 'select select-sm w-auto');
    select.dataset['testid'] = `orders-${key}`;
    for (const [id, text] of options) {
      const option = element('option', text);
      option.value = id;
      option.selected = value === id;
      select.append(option);
    }
    select.addEventListener('change', () => {
      apply(select.value);
      this.redraw();
    });
    label.append(select);
    return label;
  }

  #sort(box: HTMLElement): void {
    const { sorts } = this.view;
    for (const [index, rule] of sorts.entries()) {
      box.append(
        this.#select(
          metadata.propertyMap.get(rule.field)!.displayName!,
          `direction-${rule.field}`,
          rule.sort,
          [
            ['asc', tx('升序')],
            ['desc', tx('降序')],
            ['', tx('移除排序')]
          ],
          value => {
            if (!value) sorts.splice(index, 1);
            else sorts[index] = { field: rule.field, sort: value === 'asc' ? 'asc' : 'desc' };
          }
        )
      );
    }
    const choices = this.#options().filter(([field]) => !sorts.some(sort => sort.field === field));
    if (choices.length)
      box.append(
        this.#select('排序', 'sort-by', '', [['', tx('添加排序')], ...choices], field => {
          if (field) sorts.push({ field, sort: 'asc' });
        })
      );
  }

  #fields(box: HTMLElement): void {
    const ordered = getListViewFields(applyListViewColumns(columns, { ...this.view, hiddenFields: [] }));
    for (const [index, item] of ordered.entries()) {
      const label = element('label', item.title, 'flex items-center gap-1.5');
      const input = element('input', '', 'checkbox checkbox-xs');
      input.type = 'checkbox';
      input.dataset['testid'] = `orders-field-${item.field}`;
      input.checked = !this.view.hiddenFields.includes(item.field);
      input.disabled = input.checked && this.fields.length === 1;
      input.addEventListener('change', () => {
        this.view.hiddenFields =
          input.checked ?
            this.view.hiddenFields.filter(field => field !== item.field)
          : [...this.view.hiddenFields, item.field];
        this.redraw();
      });
      label.prepend(input);
      const pair = element('div', '', 'flex items-center gap-1');
      pair.append(
        label,
        button(
          tx('左移{v0}', { v0: tx(item.title) }),
          () => {
            this.view.fieldOrder = moveListViewItem(
              ordered.map(value => value.field),
              index,
              -1
            );
            this.redraw();
          },
          index === 0,
          {
            literal: true,
            size: 'xs',
            icon: 'arrow-left',
            iconOnly: true,
            tone: 'ghost',
            testid: `orders-move-${item.field}`
          }
        )
      );
      box.append(pair);
    }
    box.append(
      button(
        '重置字段',
        () => {
          this.view.fieldOrder = [];
          this.view.hiddenFields = [];
          this.redraw();
        },
        false,
        { tone: 'ghost' }
      )
    );
  }

  #filters(box: HTMLElement): void {
    const search = element('input', '', 'input input-sm w-56');
    search.type = 'search';
    search.placeholder = tx('搜索订单号或用户邮箱');
    search.setAttribute('aria-label', search.placeholder);
    search.dataset['testid'] = 'orders-search';
    search.value = this.filter.search;
    search.addEventListener('input', event => {
      if ((event as InputEvent).isComposing) return;
      this.filter.search = search.value;
      this.redraw();
    });
    box.append(search);
    for (const key of ['status', 'source'] as const) {
      const values = Object.entries(ORDER_MODEL[key]).map(([id, text]): [string, string] => [id, tx(text)]);
      box.append(
        this.#select(
          metadata.propertyMap.get(key)!.displayName!,
          `filter-${key}`,
          this.filter[key],
          [['all', tx('全部')], ...values],
          value => {
            this.filter[key] = value;
          }
        )
      );
    }
  }
}
