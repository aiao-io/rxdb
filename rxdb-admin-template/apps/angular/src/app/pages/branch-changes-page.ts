import { getEntityMetadata, type EntityMetadata } from '@aiao/rxdb';
import {
  buildFormFields,
  type EntityFormData,
  type FormFieldConfig,
  type RelatedEntityProvider
} from '@aiao/rxdb-model';
import { EntityFormComponent } from '@aiao/rxdb-model-angular';
import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
  untracked,
  viewChild,
  type OnInit
} from '@angular/core';
import {
  branchChangesPath,
  type BranchChangedRecord,
  type BranchChangesBrowser,
  type BranchRecordDetail,
  type CommitSummary
} from '@rxdb-admin-template/collaboration';
import { ENTITIES } from '../entities/workbench-entities';

const metadataByName = new Map<string, EntityMetadata>(
  ENTITIES.map(entity => {
    const metadata = getEntityMetadata(entity);
    return [metadata.name, metadata];
  })
);
const operationLabels = { insert: '新增', update: '修改', delete: '删除' } satisfies Record<
  BranchChangedRecord['kind'],
  string
>;

type HistoryPane = 'commits' | 'records' | 'detail';

function snapshotForm(entity: string, detail: BranchRecordDetail) {
  const metadata = metadataByName.get(entity);
  const modelFields = new Map((metadata ? buildFormFields(metadata, 'view') : []).map(field => [field.field, field]));
  const fields: FormFieldConfig[] = detail.fields.map(({ name, label }) => ({
    ...(modelFields.get(name) ?? { field: name, type: 'string' }),
    displayName: label,
    readonly: true
  }));
  const data: EntityFormData = Object.fromEntries(
    detail.fields.map(field => [field.name, modelFields.has(field.name) ? field.value : field.text])
  );
  const provider: RelatedEntityProvider = entityName =>
    detail.fields.flatMap(field =>
      field.relation === entityName && typeof field.value === 'string' ?
        [{ id: field.value, displayName: field.text }]
      : []
    );
  return { fields, data, provider, changes: detail.changes };
}

/** 按提交与实体浏览一条已推送分支的历史快照。 */
@Component({
  selector: 'app-branch-changes-page',
  imports: [DatePipe, EntityFormComponent],
  templateUrl: './branch-changes-page.html',
  styleUrl: './branch-changes-page.css'
})
export class BranchChangesPage implements OnInit {
  private readonly destroy = inject(DestroyRef);
  private readonly commitsHeading = viewChild<ElementRef<HTMLElement>>('commitsHeading');
  private readonly recordsHeading = viewChild<ElementRef<HTMLElement>>('recordsHeading');
  private readonly detailHeading = viewChild<ElementRef<HTMLElement>>('detailHeading');
  private readonly commitList = viewChild<ElementRef<HTMLOListElement>>('commitList');
  private readonly recordList = viewChild<ElementRef<HTMLOListElement>>('recordList');

  protected readonly commits = signal<readonly CommitSummary[]>([]);
  protected readonly nextBefore = signal<string | null>(null);
  protected readonly listPending = signal(false);
  protected readonly listError = signal(false);
  protected readonly pane = signal<HistoryPane>('commits');
  protected readonly operations = operationLabels;
  protected readonly active = computed(() => {
    const selection = this.selection();
    return selection ? this.commits().find(commit => commit.id === selection) : this.commits()[0];
  });
  protected readonly notFound = computed(
    () => !!this.selection() && !this.active() && !this.listPending() && !this.nextBefore() && !this.listError()
  );
  protected readonly detail = resource({
    params: () => this.active()?.id,
    loader: ({ params }) => this.source().loadDetail(params)
  });
  protected readonly detailError = computed(() => {
    const error = this.detail.error();
    return error instanceof Error ? error.message : this.t('读取分支改动失败');
  });
  protected readonly category = linkedSignal({ source: () => this.active()?.id, computation: () => '' });
  protected readonly records = computed(() => (this.detail.hasValue() ? this.detail.value().records : []));
  protected readonly categories = computed(() => [
    ...new Map(this.records().map(record => [record.entity, record.entityLabel])).entries()
  ]);
  protected readonly visibleRecords = computed(() => {
    const entity = this.category();
    return entity ? this.records().filter(record => record.entity === entity) : this.records();
  });
  protected readonly selectedRecord = linkedSignal<readonly BranchChangedRecord[], string | undefined>({
    source: this.visibleRecords,
    computation: (records, previous) => records.find(record => record.id === previous?.value)?.id ?? records[0]?.id
  });
  protected readonly record = computed(() => this.visibleRecords().find(record => record.id === this.selectedRecord()));
  protected readonly form = computed(() => {
    const record = this.record();
    if (!record || !this.detail.hasValue()) return undefined;
    const detail = this.detail.value().detail(record.id);
    return detail ? snapshotForm(record.entity, detail) : undefined;
  });

  readonly source = input.required<BranchChangesBrowser>();
  readonly selection = input<string | null>(null);
  readonly navigate = input.required<(selection: string | null) => void>();

  constructor() {
    effect(() => {
      if (!this.selection() || this.active() || this.listPending() || this.listError() || !this.nextBefore()) return;
      untracked(() => this.loadMore());
    });
  }

  ngOnInit(): void {
    if (this.selection() !== null) this.pane.set('records');
    void this.loadMore();
  }

  protected t(text: string): string {
    return this.source().translate(text);
  }

  protected path(selection: string): string {
    return branchChangesPath(this.source().id, selection);
  }

  protected pickCommit(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    this.pane.set('records');
    this.navigate()(id);
    this.focusMobile(this.recordsHeading()?.nativeElement);
  }

  protected pickRecord(id: string): void {
    this.selectedRecord.set(id);
    this.pane.set('detail');
    this.focusMobile(this.detailHeading()?.nativeElement);
  }

  protected showCommits(): void {
    this.pane.set('commits');
    this.focusList(this.commitList()?.nativeElement, this.commitsHeading()?.nativeElement);
  }

  protected showRecords(): void {
    this.pane.set('records');
    this.focusList(this.recordList()?.nativeElement, this.recordsHeading()?.nativeElement);
  }

  protected async loadMore(): Promise<void> {
    if (this.listPending()) return;
    this.listPending.set(true);
    this.listError.set(false);
    try {
      const page = await this.source().loadVersions(this.nextBefore());
      if (this.destroy.destroyed) return;
      this.commits.update(current => [...current, ...page.commits]);
      this.nextBefore.set(page.nextBefore);
    } catch {
      this.listError.set(true);
    } finally {
      this.listPending.set(false);
    }
  }

  private focusMobile(element: HTMLElement | undefined): void {
    if (element && globalThis.matchMedia?.('(max-width: 900px)').matches) requestAnimationFrame(() => element.focus());
  }

  private focusList(list: HTMLElement | undefined, heading: HTMLElement | undefined): void {
    this.focusMobile(list?.querySelector<HTMLElement>('[aria-current="true"]') ?? heading);
  }
}
