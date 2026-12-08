import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import { CODING_SESSION, draftWithFileReference } from './coding-session';
import type { WorktreeFiles } from './coding-worktree-review';

@Component({
  selector: 'app-coding-files',
  imports: [Icon],
  templateUrl: './coding-files.html',
  styleUrl: './coding-files.scss'
})
export class CodingFiles {
  private readonly chat = inject(CODING_SESSION);
  private readonly destroy = inject(DestroyRef);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('filter');
  protected readonly i18n = useCodingI18n();
  protected readonly snapshot = signal<WorktreeFiles | null>(null);
  protected readonly query = signal('');
  protected readonly selection = signal<{ path: string; content?: string } | null>(null);
  protected readonly referenceDraft = computed(() => {
    const file = this.selection();
    return file?.content === undefined ? null : draftWithFileReference(this.chat.draft(), file.path);
  });
  protected readonly pending = signal(false);
  protected readonly error = signal<'apps.coding.filesUnavailable' | 'apps.coding.fileUnavailable' | null>(null);
  protected readonly paths = computed(() => {
    const query = this.query().trim().toLowerCase();
    return (this.snapshot()?.paths ?? []).filter(path => path.toLowerCase().includes(query));
  });

  readonly composerAvailable = input.required<boolean>();
  readonly localCheckoutAvailable = input.required<boolean>();
  readonly referenceAdded = output<string>();
  readonly localFileRequested = output<string>();

  constructor() {
    afterNextRender({ write: () => this.search().nativeElement.focus() });
    void this.refresh();
  }

  protected addReference(): void {
    const draft = this.referenceDraft();
    if (draft && this.composerAvailable()) this.referenceAdded.emit(draft);
  }

  protected async refresh(): Promise<void> {
    if (this.pending()) return;
    this.selection.set(null);
    await this.load('apps.coding.filesUnavailable', async () => {
      this.snapshot.set(null);
      const files = await this.chat.worktreeFiles();
      if (!this.destroy.destroyed) this.snapshot.set(files);
    });
  }

  protected async open(path: string, head: string): Promise<void> {
    if (this.pending()) return;
    this.selection.set({ path });
    await this.load('apps.coding.fileUnavailable', async () => {
      const content = await this.chat.worktreeFile(path, head);
      if (!this.destroy.destroyed) this.selection.set({ path, content });
    });
  }

  private async load(issue: NonNullable<ReturnType<typeof this.error>>, read: () => Promise<void>): Promise<void> {
    this.pending.set(true);
    this.error.set(null);
    try {
      await read();
    } catch {
      if (!this.destroy.destroyed) this.error.set(issue);
    } finally {
      if (!this.destroy.destroyed) this.pending.set(false);
    }
  }
}
