import type {
  Audit,
  CandidateSummary,
  Member,
  PullRequestDetail,
  Resolution,
  SchemaManifest,
  Stage
} from '../model.js';
import { schemaModel } from '../schema.js';
import {
  auditActionsOf,
  auditActor,
  auditCategories,
  auditCategoryLabels,
  auditObjects,
  auditOverrides,
  auditPerson,
  auditProtectionName,
  auditSentence,
  describeAudit,
  type AuditActor,
  type AuditCategory,
  type AuditContext,
  type AuditOverrides,
  type AuditPerson
} from './audit-text.js';
import type { AuditFeedFilter, AuditFeedView } from './audit-timeline.js';
import type { CollaborationController } from './controller.js';
import { lazyDetails, type Disclosures } from './disclosure.js';
import {
  alert,
  badge,
  button,
  element,
  emptyState,
  loading,
  section,
  select,
  userElement,
  withUserContent,
  type Perform
} from './elements.js';
import { dateTime, timeElement, trunkVersionLabel, versionLabel, versionTitle } from './format.js';
import { historyPath } from './history-view.js';
import { fieldText, nameText } from './labels.js';
import { titleOf } from './records-view.js';
import { workbenchPath } from './space-directory.js';
import { tx } from './translate.js';

/**
 * 审计页用到的控制器成员（ADMIN-US-259）：各组筛选条件的时间线，以及合并追溯展开时才读的变更请求详情、合并预览、主干版本、来源分支的
 * 版本与数据模式（都是同步读，没读到时在后台读、读完重绘）。
 */
export type AuditViewSource = Pick<
  CollaborationController,
  | 'snapshot'
  | 'user'
  | 'online'
  | 'auditFeed'
  | 'loadEarlierAuditFeed'
  | 'loadPr'
  | 'prDetail'
  | 'candidateContent'
  | 'commitContent'
  | 'commitHistory'
  | 'schema'
>;

/** 审计页的入口参数（ADMIN-US-259）。 */
export interface AuditViewOptions {
  /** 应用内跳转：换筛选条件时把新的条件写进地址 */
  readonly navigate: (path: string) => void;
  /** 地址的查询（带 `?`）：筛选条件只从这里读 */
  readonly search: string;
}

/** 审计页的筛选条件（ADMIN-US-259 AC#4）：类别与操作者，不筛的项为 null；写在地址的查询里，刷新与转发给别人都保持。 */
export interface AuditFilter {
  readonly category: AuditCategory | null;
  readonly actor: string | null;
}

/** 筛选条件在地址查询里的参数名：三端都经协作包读写地址，参数名只在这里。 */
export const auditQueryKeys = Object.freeze(['category', 'actor'] as const);

/** 地址里一个认不出的筛选参数与它的取值（原样）。 */
export interface AuditUnknownFilter {
  readonly key: (typeof auditQueryKeys)[number];
  readonly value: string;
}

/** 从地址读出的筛选条件：认得出的部分，与认不出的参数（不悄悄丢掉，页面写明）。 */
export interface AuditFilterReading {
  readonly filter: AuditFilter;
  readonly unknown: readonly AuditUnknownFilter[];
}

/**
 * 筛选条件写成审计页的地址：只带要筛的项，参数按 {@link auditQueryKeys} 的顺序。
 *
 * @param filter - 筛选条件
 * @returns 站内地址
 */
export function auditPath(filter: AuditFilter): string {
  const query = new URLSearchParams();
  if (filter.category) query.set('category', filter.category);
  if (filter.actor) query.set('actor', filter.actor);
  const search = query.toString();
  return search ? `${workbenchPath('audit')}?${search}` : workbenchPath('audit');
}

/**
 * 从地址的查询读出筛选条件（{@link auditPath} 的逆）。取值为空等于不筛；类别须是六个类别之一，操作者须是工作台的有效成员；
 * 同一参数给了多次、或取值认不出的，列进 `unknown`，不当作不筛悄悄丢掉。与筛选无关的参数不读。成员名单还没读到（离线冷启动没有工作台页）
 * 时操作者判断不了：原样留在条件里、不算认不出，免得把有效成员说成认不出。
 *
 * @param search - 地址的查询（可带 `?`）
 * @param members - 工作台的有效成员；还没读到时为 undefined
 * @returns 认得出的筛选条件与认不出的参数
 */
export function auditFilterOf(search: string, members: readonly Pick<Member, 'id'>[] | undefined): AuditFilterReading {
  const query = new URLSearchParams(search);
  const unknown: AuditUnknownFilter[] = [];
  const read = (key: AuditUnknownFilter['key'], known: (value: string) => boolean): string | null => {
    const values = query.getAll(key).filter(value => value !== '');
    if (!values.length) return null;
    if (values.length === 1 && known(values[0])) return values[0];
    unknown.push({ key, value: values.join(', ') });
    return null;
  };
  const category = read('category', value => (auditCategories as readonly string[]).includes(value));
  const actor = read('actor', value => !members || members.some(member => member.id === value));
  return { filter: { category: category as AuditCategory | null, actor }, unknown };
}

/** 交给控制器的筛选条件：类别展开成它的动作名，操作者原样。 */
const feedFilterOf = (filter: AuditFilter): AuditFeedFilter => ({
  actions: filter.category ? auditActionsOf(filter.category) : null,
  actorId: filter.actor
});

/**
 * 「审计」页（`/audit`，ADMIN-US-259）：工作台里谁在何时对什么做了什么，新的在上，每条一句看得懂的话（事件文案登记表
 * `audit-text.ts`），有改动的写明改前与改后；默认不出现 JSON 与内部标识，展开「技术详情」才列出事件、操作、操作者与对象的标识。
 * 读到登记表里没有的事件原样呈现为「未登记的事件」加动作名，不丢条目。可以按类别与操作者筛选（在服务端筛，筛选条件写在地址里，见
 * {@link auditPath}）；地址里认不出的条件写明是哪几项、不显示列表，给出清除筛选的链接。还有更早的事件时末尾可以加载更早的一页，没有时
 * 写明。页面不显示事件总数（版本行的计数含升级前写下的订阅与已读记录，与列表对不上）。审计只在内存里，每组筛选条件一条时间线：修订号
 * 变化后只重读正在看的那组的第一页，期间照常显示已读到的条目；离线时保留已读到的条目并写明读取时间，加载更早与切换筛选停用并写明需要
 * 联网；这组条件本次没读到过任何条目（含离线冷启动）时写明查看审计需要联网，不显示空列表。合并与一键合并的条目另有收起的「合并追溯」
 * （AC#5，见 {@link mergeTrace}），展开才读，读到之前各部分显示占位，不挡列表。
 *
 * @param controller - 控制器（各组筛选条件的时间线、成员与当前已读到的变更请求和分支）
 * @param perform - 用户操作的统一执行（失败时提示）
 * @param disclosures - 展开状态（技术详情按需生成）
 * @param options - 应用内跳转与地址的查询
 * @returns 页面元素
 */
export function auditView(
  controller: AuditViewSource,
  perform: Perform,
  disclosures: Disclosures,
  options: AuditViewOptions
): HTMLElement {
  const page = section('审计', {
    icon: 'list-checks',
    description: '工作台里谁在何时对什么做了什么，新的在上；展开「技术详情」查看事件、操作与对象的标识'
  });
  page.dataset['testid'] = 'audit-page';
  const snapshot = controller.snapshot;
  // 离线冷启动没有工作台页：成员名单未知，操作者不判断，下面按这组条件没读到过写明需要联网
  const { filter, unknown } = auditFilterOf(options.search, snapshot?.members);
  if (unknown.length) {
    page.append(filterBar(controller, filter, options), unknownNote(unknown, options));
    return page;
  }
  // 在线时读这组条件的第一页（未命中在后台读，修订号刚变时也是），读到之前与离线时交回本次已读到的条目，离线不发请求
  const feed = controller.auditFeed(feedFilterOf(filter));
  if (!feed && !controller.online) {
    page.append(offlineNote(null));
    return page;
  }
  page.append(filterBar(controller, filter, options));
  if (!feed) {
    page.append(loading());
    return page;
  }
  if (!controller.online) page.append(offlineNote(feed.readAt));
  const context: AuditContext = {
    members: snapshot?.members ?? [],
    user: controller.user,
    prs: snapshot?.prs ?? [],
    tasks: snapshot?.tasks ?? []
  };
  const filtered = filter.category !== null || filter.actor !== null;
  const view: EntryView = { controller, perform, disclosures, navigate: options.navigate, context };
  page.append(entryList(feed.events, filtered, view), listEnd(controller, feed, filter, perform));
  return page;
}

/** 渲染条目要用的东西：控制器（合并追溯的读取）、操作执行、展开状态、站内跳转与句子的上下文。 */
interface EntryView {
  readonly controller: AuditViewSource;
  readonly perform: Perform;
  readonly disclosures: Disclosures;
  readonly navigate: (path: string) => void;
  readonly context: AuditContext;
}

/**
 * 筛选条（ADMIN-US-259 AC#4）：类别（`audit-filter-category`，「全部」加六个类别）与操作者（`audit-filter-actor`，「全部成员」加工作台的
 * 有效成员）。取值只来自地址，不进表单草稿；选了就把新条件写进地址，页面按新地址重读，重绘后焦点留在同一个下拉上（`data-route-control`，
 * 由挂载方接回）。离线时两个都停用并写明需要联网。
 */
function filterBar(controller: AuditViewSource, filter: AuditFilter, options: AuditViewOptions): HTMLElement {
  const bar = element('div', '', 'flex flex-wrap items-end gap-3');
  bar.dataset['testid'] = 'audit-filters';
  const category = select(
    '类别',
    [
      { value: '', label: tx('全部') },
      ...auditCategories.map(value => ({ value, label: tx(auditCategoryLabels[value]) }))
    ],
    filter.category ?? ''
  );
  const actor = select(
    '操作者',
    [
      { value: '', label: tx('全部成员') },
      ...(controller.snapshot?.members ?? []).map(member => ({ value: member.id, label: member.email }))
    ],
    filter.actor ?? ''
  );
  const go = (next: AuditFilter) => options.navigate(auditPath(next));
  category.control.addEventListener('change', () =>
    go({ ...filter, category: (category.control.value || null) as AuditCategory | null })
  );
  actor.control.addEventListener('change', () => go({ ...filter, actor: actor.control.value || null }));
  for (const [field, testid] of [
    [category, 'audit-filter-category'],
    [actor, 'audit-filter-actor']
  ] as const) {
    field.control.dataset['testid'] = testid;
    // 取值只来自地址：挂载方重绘时不当作打字推迟，焦点由它接回新的下拉（键盘换了条件之后不掉到页面开头，AC#10）
    field.control.dataset['routeControl'] = testid;
    delete field.control.dataset['formKey'];
    field.wrapper.classList.add('max-w-xs');
    bar.append(field.wrapper);
  }
  if (controller.online) return bar;
  const reason = element('p', '需要联网', 'text-xs text-base-content/70');
  reason.id = 'audit-filter-reason';
  reason.dataset['testid'] = 'audit-filter-reason';
  for (const field of [category, actor]) {
    field.control.disabled = true;
    field.control.dataset['disabledReason'] = 'offline';
    field.control.setAttribute('aria-describedby', reason.id);
  }
  bar.append(reason);
  return bar;
}

/**
 * 地址里认不出的筛选条件（`audit-filter-unknown`）：原样写明是哪几项（标为数据），列表不显示——免得把不符合地址的条目当成筛选结果；
 * 给出清除筛选的链接（`audit-filter-reset`），筛选条照常可以重新选择。
 */
function unknownNote(unknown: readonly AuditUnknownFilter[], options: AuditViewOptions): HTMLElement {
  const body = element('div', '', 'space-y-1');
  const items = unknown.map(item => `${item.key}=${item.value}`).join(', ');
  body.append(
    withUserContent('地址里有认不出的筛选条件：{v0}', { v0: items }, 'v0', 'block'),
    element('p', '为免显示与地址不符的结果，列表暂不显示：可以在上面重新选择，或清除筛选')
  );
  const reset = element('a', '清除筛选，查看全部事件', 'link link-primary text-sm');
  const all = auditPath({ category: null, actor: null });
  reset.href = all;
  reset.dataset['testid'] = 'audit-filter-reset';
  reset.addEventListener('click', event => {
    event.preventDefault();
    options.navigate(all);
  });
  body.append(reset);
  const note = alert(body, 'warning');
  note.dataset['testid'] = 'audit-filter-unknown';
  return note;
}

/**
 * 离线说明（`audit-offline`）：给了读取时刻时 `data-reason` 为 `offline`，写明已读到的条目是什么时候读到的；没有（这组条件本次一页都没读到过）
 * 时为 `never-loaded`，写明查看审计需要联网。
 */
function offlineNote(readAt: number | null): HTMLElement {
  const node =
    readAt === null ?
      emptyState('cloud-off', '查看审计需要联网：恢复联网后即可查看')
    : alert(
        tx('当前离线：显示的是 {v0} 读到的条目；加载更早的事件与切换筛选需要联网', { v0: dateTime(readAt) }),
        'warning'
      );
  node.dataset['testid'] = 'audit-offline';
  node.dataset['reason'] = readAt === null ? 'never-loaded' : 'offline';
  return node;
}

/** 条目列表，新的在上（控制器交回的时间线是时间正序）；空时按有没有筛选写明。 */
function entryList(events: readonly Audit[], filtered: boolean, view: EntryView): HTMLElement {
  if (!events.length)
    return element('p', filtered ? '没有符合筛选条件的事件' : '还没有审计事件', 'text-sm text-base-content/70');
  const list = element('ol', '', 'divide-y divide-base-300 rounded-box border border-base-300');
  list.setAttribute('aria-label', tx('审计条目'));
  for (const event of [...events].reverse()) list.append(entry(event, view));
  return list;
}

/** 一条：操作者、做了什么（句子与改前改后）、时间与收起的技术详情；合并与一键合并另有收起的合并追溯。 */
function entry(event: Audit, view: EntryView): HTMLElement {
  const { context, disclosures } = view;
  const description = describeAudit(event, context);
  const actor = auditActor(event, context);
  const item = element('li', '', 'space-y-1 px-4 py-3');
  item.dataset['testid'] = 'audit-entry';
  item.dataset['eventId'] = event.id;
  item.dataset['action'] = event.action;
  item.dataset['registered'] = String(description.registered);
  if (description.category) item.dataset['category'] = description.category;
  const line = element('p', '', 'flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm', true);
  const who =
    actor.state === 'member' || actor.state === 'departed' ?
      userElement('span', actor.text, 'font-medium')
    : element('span', actor.text, 'font-medium', true);
  who.dataset['testid'] = 'audit-entry-actor';
  who.dataset['state'] = actor.state;
  line.append(who);
  if (actor.state === 'departed') line.append(badge('已离开'));
  line.append(auditSentence(description));
  const meta = element('div', '', 'flex flex-wrap items-center gap-x-3 text-xs text-base-content/70');
  meta.append(timeElement(event.at), technicalDetails(event, actor.run, disclosures));
  item.append(line);
  const overrides = description.registered ? auditOverrides(event) : null;
  if (overrides) item.append(overridesNode(overrides, view.controller.schema()));
  item.append(meta);
  if (description.registered && mergeActions.includes(event.action)) item.append(mergeTrace(event, actor, view));
  return item;
}

/**
 * 接替条目的留痕（`audit-entry-overrides`，ADMIN-US-257 AC#3、ADMIN-US-259 AC#2）：先写两个处数——覆盖了主干的更新与与更新前不一致的，
 * 再逐处列出覆盖所在的记录与字段（`audit-entry-override`）：记录用写入时记下的显示名，字段用数据模式里的标签（数据模式还没读到时写字段名），
 * 整条记录的情形写「整条记录」；逐处记下的位置少于总处数时写明另有几处。
 */
function overridesNode(overrides: AuditOverrides, schema: SchemaManifest | undefined): HTMLElement {
  const node = element('div', '', 'text-sm');
  node.dataset['testid'] = 'audit-entry-overrides';
  node.dataset['overrides'] = String(overrides.total);
  node.dataset['mismatches'] = String(overrides.mismatches);
  const counts = tx('覆盖了主干的更新 {v0} 处，与更新前不一致 {v1} 处', {
    v0: overrides.total,
    v1: overrides.mismatches
  });
  node.append(element('p', counts, 'font-medium', true));
  if (overrides.places.length) {
    const list = element('ul', '', 'list-disc pl-5');
    for (const place of overrides.places) {
      const label =
        place.field === null ? tx('整条记录')
        : schema ? tx(fieldText(schema, place.entity, place.field))
        : place.field;
      const item = element('li', '', '', true);
      item.dataset['testid'] = 'audit-entry-override';
      item.dataset['recordId'] = place.recordId;
      item.append(withUserContent('{v0} · {v1}', { v0: nameText(place.entity, place), v1: label }, 'v0'));
      list.append(item);
    }
    node.append(list);
  }
  const rest = overrides.total - overrides.places.length;
  if (rest > 0) node.append(element('p', tx('另有 {v0} 处未逐一列出', { v0: rest }), 'text-base-content/70', true));
  return node;
}

/** 技术详情（`audit-entry-details`）：默认收起，展开才生成；列出标识与完整时间，不出现 JSON。 */
function technicalDetails(event: Audit, run: string | undefined, disclosures: Disclosures): HTMLElement {
  const { details, open } = lazyDetails(`audit-details:${event.id}`, disclosures);
  details.dataset['testid'] = 'audit-entry-details';
  details.append(element('summary', '技术详情', 'cursor-pointer'));
  if (!open) return details;
  const objects = auditObjects(event);
  const rows: [string, string][] = [
    ['事件标识', event.id],
    ['操作标识', event.operationId],
    ['操作者标识', event.actorId],
    ...(objects.length ? [['对象标识', objects.join(', ')] as [string, string]] : []),
    ...(run === undefined ? [] : [['部署运行标识', run] as [string, string]]),
    ['完整时间', dateTime(event.at)]
  ];
  const list = element('dl', '', 'mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1');
  // 取值是标识与时刻，原样显示、标为数据（停用词走查跳过它）
  for (const [term, value] of rows)
    list.append(element('dt', term, 'font-medium'), userElement('dd', value, 'break-all font-mono'));
  details.append(list);
  return details;
}

/**
 * 列表末尾：还有更早的事件时是「加载更早的事件」（沿用当前的筛选条件；离线时保留、可聚焦，写明需要联网），没有时写明没有更早的事件。
 */
function listEnd(controller: AuditViewSource, feed: AuditFeedView, filter: AuditFilter, perform: Perform): HTMLElement {
  if (!feed.hasEarlier) {
    const end = element('p', '没有更早的事件', 'text-center text-xs text-base-content/70');
    end.dataset['testid'] = 'audit-end';
    return end;
  }
  const wrap = element('div', '', 'flex flex-col items-start gap-1');
  const offline = !controller.online;
  const more = button(
    '加载更早的事件',
    () => (offline ? undefined : perform(() => controller.loadEarlierAuditFeed(feedFilterOf(filter)))),
    false,
    { tone: 'ghost', size: 'xs', testid: 'audit-load-more' }
  );
  wrap.append(more);
  if (!offline) return wrap;
  const reason = element('p', '需要联网', 'text-xs text-base-content/70');
  reason.id = 'audit-load-more-reason';
  reason.dataset['testid'] = 'audit-load-more-reason';
  more.setAttribute('aria-disabled', 'true');
  more.setAttribute('aria-describedby', reason.id);
  more.dataset['disabledReason'] = 'offline';
  more.title = tx('需要联网');
  more.classList.add('btn-disabled', 'pointer-events-auto');
  wrap.append(reason);
  return wrap;
}

/** 进入主干的两种动作：变更请求的合并与一键合并到主干，条目带合并追溯。 */
const mergeActions: readonly string[] = ['merge', 'merge_branch'];

/** 合并追溯要用的几项，取自事件详情（服务端按白名单写下的）；升级前的事件缺的项为 null。 */
interface MergeFacts {
  /** 变更请求：合并是命令里的，一键合并是结果里服务端新建的 */
  readonly prId: string | null;
  /** 变更请求当时的标题：写入时的快照，或一键合并命令里的标题 */
  readonly title: string | null;
  /** 来源分支 */
  readonly taskId: string | null;
  /** 所依据的合并预览 */
  readonly candidateId: string | null;
  /** 合并进来的主干版本 */
  readonly head: string | null;
  /** 合并时的主干保护：修订号与阶段配置（只记了修订号的事件没有阶段配置，档名不写） */
  readonly policy: { readonly version: number; readonly stages: readonly Stage[] | null } | null;
  /** 合并时服务端按合并条件同一份归入算出的批准人（`approvedBy`）；一键合并与升级前写下的合并没有，为 null */
  readonly approvedBy: readonly string[] | null;
  /** 写入时记下的人的脱敏邮箱，以成员标识为键：操作者（快照的 `actor`）与合并追溯点名的人（快照的 `people`）；升级前的事件没有 */
  readonly people: Readonly<Record<string, string>>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const textOf = (value: unknown) => (typeof value === 'string' ? value : null);
const recordOf = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {});

/** 合并时的主干保护：修订号是数字才算。 */
function policyOf(value: unknown): MergeFacts['policy'] {
  if (!isRecord(value) || typeof value['version'] !== 'number') return null;
  return { version: value['version'], stages: Array.isArray(value['stages']) ? (value['stages'] as Stage[]) : null };
}
/** 一组标识：是数组时取其中的文本项，否则为 null。 */
const idsOf = (value: unknown): string[] | null =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : null;
/** 快照里点名的人：只收取值是文本的项。 */
const peopleOf = (value: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(recordOf(value)).filter((item): item is [string, string] => typeof item[1] === 'string')
  );
/** 从合并或一键合并的事件详情里取追溯要用的几项。 */
function factsOf(event: Audit): MergeFacts {
  const { details } = event;
  const result = recordOf(details['result']);
  const snapshot = recordOf(details['snapshot']);
  const actor = textOf(snapshot['actor']);
  return {
    prId: textOf(details['prId']) ?? textOf(result['prId']),
    title: textOf(snapshot['request']) ?? textOf(details['title']),
    taskId: textOf(result['taskId']) ?? textOf(details['taskId']),
    candidateId: textOf(result['candidateId']) ?? textOf(details['candidateId']),
    head: textOf(result['head']),
    policy: policyOf(result['policy']),
    approvedBy: idsOf(details['approvedBy']),
    people: { ...(actor === null ? {} : { [event.actorId]: actor }), ...peopleOf(snapshot['people']) }
  };
}

/** 每个控制器为合并追溯读过的变更请求：读不到（已删除或无权）的不再读，重绘也不重复读。 */
const requestedPrs = new WeakMap<AuditViewSource, Set<string>>();
/** 变更请求不在已读到的团队页里时读进来一次（之后详情、来源分支的版本才读得到）；离线不读，联网后展开着的追溯重绘时再读。 */
function requestPr(view: EntryView, prId: string): void {
  const { controller } = view;
  if (!controller.online || controller.snapshot?.prs.some(pr => pr.id === prId)) return;
  const requested = requestedPrs.get(controller) ?? new Set<string>();
  requestedPrs.set(controller, requested);
  if (requested.has(prId)) return;
  requested.add(prId);
  void view.perform(() => controller.loadPr(prId));
}

/**
 * 追溯里的一个人（`auditPerson()`）：有效成员写当前邮箱；已离开的写写入时记下的脱敏邮箱（操作者与快照的 `people`），没有记下的写「已离开的
 * 成员」加短标识。合并人一格另取操作者的呈现（还认得出部署身份）。
 */
const who = (view: EntryView, facts: MergeFacts, id: string): AuditPerson =>
  auditPerson(view.context, id, Object.hasOwn(facts.people, id) ? facts.people[id] : null);
/** 单独一格里的一个人：邮箱是用户内容，已离开的另标「已离开」；「已离开的成员」、部署方与受邀人是产品文案。 */
function personNode(person: AuditPerson | AuditActor): Node {
  const node = element('span', '', '', true);
  const named = person.state === 'member' || person.state === 'departed';
  node.append(named ? userElement('span', person.text) : element('span', person.text, '', true));
  if (person.state === 'departed') node.append(' ', badge('已离开'));
  return node;
}
/** 句子里的人只写称呼（邮箱或「已离开的成员」），不另标；哪些占位符是用户内容：称呼是邮箱（有效成员或记下的脱敏邮箱）的那几个。 */
const userKeys = (people: Readonly<Record<string, AuditPerson>>) =>
  Object.entries(people)
    .filter(([, person]) => person.state !== 'departed-unknown')
    .map(([key]) => key);
/** 站内链接：点击经路由跳转。 */
function link(content: Node | string, path: string, view: EntryView): HTMLAnchorElement {
  const anchor = element('a', '', 'link link-primary', true);
  anchor.setAttribute('href', path);
  anchor.append(content);
  anchor.addEventListener('click', event => {
    event.preventDefault();
    view.navigate(path);
  });
  return anchor;
}
/** 所依据的合并预览的摘要（取自变更请求详情）；没读到时为 undefined。 */
const summaryOf = (detail: PullRequestDetail | undefined, facts: MergeFacts): CandidateSummary | undefined =>
  detail && facts.candidateId !== null && Object.hasOwn(detail.candidates, facts.candidateId) ?
    detail.candidates[facts.candidateId]
  : undefined;

/**
 * 合并追溯（`audit-entry-trace`，ADMIN-US-259 AC#5）：收起时只有标题；展开才读，各部分取自现有读面——变更请求（链到变更请求页）、所依据的
 * 合并预览（谁在何时生成）、逐项的冲突选择（记录显示名 · 字段标签：用分支的、用主干的或手动填写，不写取值）、批准人（合并时服务端记下的
 * 计入批准，`approvedBy`）、被撤销的阻塞意见及理由（合并之前的）、当时的主干保护修订与档、实际合并人、合并进来的主干版本（「合并：〈标题〉」，
 * 只标合并人，链到历史页的那个版本）与来源分支上的版本（各标作者，分开显示）。之后离开了工作台的人写合并时记下的脱敏邮箱（单独一格的另标
 * 「已离开」），没有记下的写「已离开的成员」加短标识。每一项读到之前或读不到时显示占位（`data-state="pending"`），不挡列表；变更请求不在
 * 已读到的团队页里时先读进来一次。
 */
function mergeTrace(event: Audit, actor: AuditActor, view: EntryView): HTMLElement {
  const { details, open } = lazyDetails(`audit-trace:${event.id}`, view.disclosures);
  details.dataset['testid'] = 'audit-entry-trace';
  details.append(element('summary', '合并追溯', 'cursor-pointer text-xs text-base-content/70'));
  if (!open) return details;
  const facts = factsOf(event);
  if (facts.prId !== null) requestPr(view, facts.prId);
  const detail = facts.prId === null ? undefined : view.controller.prDetail(facts.prId);
  const summary = summaryOf(detail, facts);
  const rows: [string, string, Node | null][] = [
    ['变更请求', 'audit-trace-request', requestNode(facts, view)],
    ['合并预览', 'audit-trace-preview', summary ? previewNode(summary, facts, view) : null],
    ['冲突选择', 'audit-trace-resolutions', summary ? resolutionsNode(summary, view) : null],
    ['批准人', 'audit-trace-approvers', approversNode(event, facts, view)],
    ['被撤销的阻塞意见', 'audit-trace-dismissed', detail ? dismissedNode(detail, event, facts, view) : null],
    ['主干保护', 'audit-trace-policy', policyNode(facts)],
    ['合并人', 'audit-trace-merger', personNode(actor)],
    ['主干版本', 'audit-trace-version', versionNode(facts, view)],
    ['来源分支上的版本', 'audit-trace-branch-versions', branchVersionsNode(facts, view)]
  ];
  const list = element('dl', '', 'mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm');
  for (const [term, testid, value] of rows) {
    const cell = element('dd', '', 'min-w-0', true);
    cell.dataset['testid'] = testid;
    cell.dataset['state'] = value ? 'loaded' : 'pending';
    cell.append(value ?? element('span', '还没读到', 'text-base-content/60'));
    list.append(element('dt', term, 'font-medium'), cell);
  }
  details.append(list);
  return details;
}

/** 变更请求：标题（当时的，其次是已读到的）链到变更请求页。 */
function requestNode(facts: MergeFacts, view: EntryView): Node | null {
  if (facts.prId === null) return null;
  const title = facts.title ?? view.controller.snapshot?.prs.find(pr => pr.id === facts.prId)?.title;
  return title === undefined ? null : link(userElement('span', title), workbenchPath(`changes/${facts.prId}`), view);
}
/** 所依据的合并预览：谁在何时生成。 */
function previewNode(summary: CandidateSummary, facts: MergeFacts, view: EntryView): Node {
  const generator = who(view, facts, summary.actorId);
  return withUserContent(
    '{v1} 于 {v0} 生成',
    { v0: dateTime(summary.at), v1: generator.text },
    userKeys({ v1: generator })
  );
}
/** 冲突选择的三种写法。 */
const choiceWords: Readonly<Record<Resolution['choice'], string>> = Object.freeze({
  source: '用分支的',
  target: '用主干的',
  custom: '手动填写'
});
/** 逐项的冲突选择：记录显示名与字段标签取自合并预览的结果与数据模式，两者都读到才写；手动填写的取值不写。 */
function resolutionsNode(summary: CandidateSummary, view: EntryView): Node | null {
  if (!summary.resolutions.length) return element('span', '没有冲突选择');
  const content = view.controller.candidateContent(summary.id);
  const schema = view.controller.schema();
  if (!content || !schema) return null;
  const model = schemaModel(schema);
  const list = element('ul', '', 'list-disc pl-5');
  for (const resolution of summary.resolutions) {
    // 冲突位置的键是「记录标识/字段」，整条记录的冲突字段处是 $record（记录标识里没有斜杠）
    const split = resolution.key.indexOf('/');
    const [recordId, field] = [resolution.key.slice(0, split), resolution.key.slice(split + 1)];
    const row = Object.hasOwn(content.records, recordId) ? content.records[recordId] : undefined;
    const name = row ? titleOf(model.entity(row.entity), recordId, row) : tx('（已删除的记录）');
    const label =
      field === '$record' ? tx('整条记录')
      : row ? tx(fieldText(schema, row.entity, field))
      : field;
    const item = element('li', '', '', true);
    item.append(
      withUserContent('{v0} · {v1}：{v2}', { v0: name, v1: label, v2: tx(choiceWords[resolution.choice]) }, 'v0')
    );
    list.append(item);
  }
  return list;
}
/**
 * 批准人：合并时服务端按合并条件同一份归入记下的（`approvedBy`：每人只看最新一条结论、授权代次没变的有效批准），不按审核记录重算——浏览器
 * 看不到合并那一刻的授权代次。一键合并不经批准写「没有批准」；升级前写下的合并没有记下，写「没有记下」。
 */
function approversNode(event: Audit, facts: MergeFacts, view: EntryView): Node {
  if (event.action === 'merge_branch') return element('span', '没有批准');
  if (facts.approvedBy === null) return element('span', '没有记下');
  if (!facts.approvedBy.length) return element('span', '没有批准');
  const node = element('span', '', '', true);
  facts.approvedBy.forEach((id, index) => {
    if (index) node.append(tx('、'));
    node.append(personNode(who(view, facts, id)));
  });
  return node;
}
/** 被撤销的阻塞意见及理由：这条变更请求上、合并之前的撤销；撤销的人与被撤销的审核者已离开时写合并时记下的脱敏邮箱。 */
function dismissedNode(detail: PullRequestDetail, event: Audit, facts: MergeFacts, view: EntryView): Node {
  const dismissed = detail.reviews.filter(review => review.decision === 'dismiss' && review.at <= event.at);
  if (!dismissed.length) return element('span', '没有被撤销的阻塞意见');
  const list = element('ul', '', 'list-disc pl-5');
  for (const review of dismissed) {
    const item = element('li', '', '', true);
    // 撤销记录一定带被撤销的审核者（服务端写下的形状）
    const people = { v0: who(view, facts, review.reviewerId), v1: who(view, facts, review.dismissedReviewerId!) };
    const values = { v0: people.v0.text, v1: people.v1.text, v2: review.reason };
    item.append(withUserContent('{v0} 撤销了 {v1} 的阻塞意见，理由：{v2}', values, [...userKeys(people), 'v2']));
    list.append(item);
  }
  return list;
}
/** 当时的主干保护：修订号与档（取自事件详情，不另读）。 */
function policyNode(facts: MergeFacts): Node {
  if (!facts.policy) return element('span', '没有记下');
  const { version, stages } = facts.policy;
  const text =
    stages === null ?
      tx('修订 {v0}', { v0: version })
    : tx('修订 {v0}，{v1}', { v0: version, v1: tx(auditProtectionName(stages)) });
  return element('span', text, '', true);
}
/** 版本的作者（{@link who}）；没有作者（主干起点）时不写。 */
const authorNode = (view: EntryView, facts: MergeFacts, authorId: string | null): Node =>
  authorId === null ? document.createTextNode('') : personNode(who(view, facts, authorId));
/**
 * 合并进来的主干版本：「合并：〈标题〉」只标合并人（与历史页、拉取摘要同一写法），链到历史页的那个版本。合并版本的作者就是合并人，已离开的
 * 写写入时记下的称呼并标「已离开」。
 */
function versionNode(facts: MergeFacts, view: EntryView): Node | null {
  if (facts.head === null) return element('span', '没有记下');
  const version = view.controller.commitContent(facts.head);
  if (!version) return null;
  const label = trunkVersionLabel(version, view.context.members, view.context.user);
  const node = element('span', '', '', true);
  node.append(
    link(versionTitle(label), historyPath({ version: facts.head }), view),
    ` · ${label.role} `,
    authorNode(view, facts, version.authorId)
  );
  return node;
}
/** 来源分支上的版本：各标作者，与主干版本分开；还有更早的链到历史页的那条分支。 */
function branchVersionsNode(facts: MergeFacts, view: EntryView): Node | null {
  if (facts.prId === null) return null;
  const history = view.controller.commitHistory({ prId: facts.prId });
  if (!history) return null;
  const node = element('div', '', 'space-y-1', true);
  if (!history.commits.length) node.append(element('span', '没有版本'));
  const list = element('ul', '', 'list-disc pl-5');
  for (const commit of history.commits) {
    const label = versionLabel(commit, view.context.members, view.context.user);
    const item = element('li', '', '', true);
    item.append(versionTitle(label), ` · ${label.role} `, authorNode(view, facts, commit.authorId));
    list.append(item);
  }
  if (history.commits.length) node.append(list);
  if (history.hasEarlier && facts.taskId !== null)
    node.append(link(tx('在历史页查看更早的版本'), historyPath({ branch: facts.taskId }), view));
  return node;
}
