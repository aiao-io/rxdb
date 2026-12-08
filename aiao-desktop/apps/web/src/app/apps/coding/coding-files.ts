import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren
} from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import { indexWorktreeFiles, visibleWorktreeRows } from './coding-file-tree';
import { CodingFileCheckout, type CheckoutVersion } from './coding-file-checkout';
import { CODING_SESSION, draftWithFileReference } from './coding-session';
import type { WorktreeFiles } from './coding-worktree-review';

@Component({
  selector: 'app-coding-files',
  imports: [CodingFileCheckout, Icon],
  templateUrl: './coding-files.html',
  styleUrl: './coding-files.scss'
})
export class CodingFiles {
  private readonly chat = inject(CODING_SESSION);
  private readonly destroy = inject(DestroyRef);
  private connection: string | null = null;
  private refreshPending = false;
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('filter');
  private readonly fileButtons = viewChildren<ElementRef<HTMLButtonElement>>('fileButton');
  private readonly tree = computed(() => indexWorktreeFiles(this.snapshot()?.paths ?? []));
  protected readonly i18n = useCodingI18n();
  protected readonly snapshot = signal<WorktreeFiles | null>(null);
  protected readonly query = signal('');
  protected readonly selection = signal<{ path: string; content?: string; head?: string } | null>(null);
  protected readonly referenceDraft = computed(() => {
    const file = this.selection();
    return file?.content === undefined ? null : draftWithFileReference(this.chat.draft(), file.path);
  });
  protected readonly pending = signal(false);
  protected readonly error = signal<'apps.coding.filesUnavailable' | 'apps.coding.fileUnavailable' | null>(null);
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  protected readonly fileFilter = computed(() => this.query().trim().toLowerCase());
  protected readonly rows = computed(() => {
    const filter = this.fileFilter();
    if (!filter) return visibleWorktreeRows(this.tree(), this.expanded());
    return (this.snapshot()?.paths ?? [])
      .filter(path => path.toLowerCase().includes(filter))
      .map(path => ({ path, name: path, depth: 0, folder: false }));
  });

  readonly composerAvailable = input.required<boolean>();
  readonly localCheckoutAvailable = input.required<boolean>();
  readonly checkoutVersion = input<CheckoutVersion | null>();
  readonly checkoutRequested = output<void>();
  readonly referenceAdded = output<string>();
  readonly localFileRequested = output<string>();

  constructor() {
    afterNextRender({ write: () => this.search().nativeElement.focus() });
    effect(() => {
      const connection = this.chat.canBrowseWorktree() ? this.chat.connectionId() : null;
      const busy = this.chat.busy() || this.chat.syncingWorktree();
      untracked(() => {
        const changed = this.connection !== connection;
        if (changed) this.reset(connection);
        if (connection && (changed || !busy)) void this.refresh();
      });
    });
  }

  protected toggleFolder(path: string): void {
    this.expanded.update(previous => {
      const expanded = new Set(previous);
      if (!expanded.delete(path)) expanded.add(path);
      return expanded;
    });
  }

  protected collapseFolders(): void {
    if (!this.fileFilter()) this.expanded.set(new Set());
  }

  protected focusResult(event: KeyboardEvent, position: number): void {
    if (event.isComposing) return;
    const index =
      event.key === 'ArrowDown' ? position + 1
      : event.key === 'ArrowUp' && position >= 0 ? position - 1
      : undefined;
    if (index === undefined) return;
    const destination = index < 0 ? this.search() : this.fileButtons()[index];
    if (!destination) return;
    event.preventDefault();
    destination.nativeElement.focus();
  }

  protected addReference(): void {
    const draft = this.referenceDraft();
    if (draft && this.composerAvailable() && !this.pending()) this.referenceAdded.emit(draft);
  }

  protected async refresh(): Promise<void> {
    const connection = this.connection;
    if (!connection || !this.isCurrent(connection)) return;
    if (this.pending()) {
      this.refreshPending = true;
      return;
    }
    const path = this.selection()?.path;
    await this.load(connection, () => this.readIndex(path, connection));
  }

  protected async open(path: string, head: string): Promise<void> {
    const connection = this.connection;
    if (!connection || !this.isCurrent(connection) || this.pending()) return;
    this.selection.set({ path });
    await this.load(connection, () => this.readPreview(path, head, connection));
  }

  private async readIndex(path: string | undefined, connection: string): Promise<void> {
    try {
      const files = await this.chat.worktreeFiles();
      if (!this.isCurrent(connection)) return;
      this.snapshot.set(files);
      if (path && files.paths.includes(path)) await this.readPreview(path, files.head, connection);
      else this.selection.set(null);
    } catch {
      if (!this.isCurrent(connection)) return;
      this.snapshot.set(null);
      this.selection.set(path ? { path } : null);
      this.error.set('apps.coding.filesUnavailable');
    }
  }

  private async readPreview(path: string, head: string, connection: string): Promise<void> {
    try {
      const content = await this.chat.worktreeFile(path, head);
      if (this.isCurrent(connection)) this.selection.set({ path, content, head });
    } catch {
      if (!this.isCurrent(connection)) return;
      this.selection.set({ path });
      this.error.set('apps.coding.fileUnavailable');
    }
  }

  private async load(connection: string, read: () => Promise<void>): Promise<void> {
    this.pending.set(true);
    this.error.set(null);
    try {
      await read();
    } finally {
      this.finishRead(connection);
    }
  }

  private finishRead(connection: string): void {
    if (!this.isCurrent(connection)) return;
    this.pending.set(false);
    if (!this.refreshPending) return;
    this.refreshPending = false;
    void this.refresh();
  }

  private isCurrent(connection: string): boolean {
    return (
      !this.destroy.destroyed &&
      this.connection === connection &&
      this.chat.connectionId() === connection &&
      this.chat.canBrowseWorktree()
    );
  }

  private reset(connection: string | null): void {
    this.connection = connection;
    this.refreshPending = false;
    this.pending.set(false);
    this.snapshot.set(null);
    this.selection.set(null);
    this.error.set(null);
    this.expanded.set(new Set());
    this.query.set('');
  }
}
