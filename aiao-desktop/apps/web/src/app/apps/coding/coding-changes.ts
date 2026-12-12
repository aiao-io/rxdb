import { Component, DestroyRef, effect, inject, input, output, signal, untracked } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { CodingEditReview } from './coding-edit-review';
import { CodingFileCheckout, type CheckoutVersion } from './coding-file-checkout';
import { CODING_SESSION } from './coding-session';
import type { WorktreeChanges, WorktreeDiff } from './coding-worktree-review';

@Component({
  selector: 'app-coding-changes',
  imports: [CodingEditReview, CodingFileCheckout],
  templateUrl: './coding-changes.html',
  styleUrl: './coding-changes.scss'
})
export class CodingChanges {
  private readonly chat = inject(CODING_SESSION);
  private readonly destroy = inject(DestroyRef);
  private connection: string | null = null;
  private refreshPending = false;
  protected readonly i18n = useCodingI18n();
  protected readonly snapshot = signal<WorktreeChanges | null>(null);
  protected readonly selection = signal<{ path: string; diff?: WorktreeDiff; head?: string } | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<'apps.coding.changesUnavailable' | 'apps.coding.changeUnavailable' | null>(null);
  protected readonly kindLabel = {
    added: 'apps.coding.added',
    modified: 'apps.coding.modified',
    deleted: 'apps.coding.deleted'
  };

  readonly localCheckoutAvailable = input.required<boolean>();
  readonly checkoutVersion = input<CheckoutVersion | null>();
  readonly checkoutRequested = output<void>();
  readonly localFileRequested = output<string>();

  constructor() {
    effect(() => {
      const connection = this.chat.canReviewWorktree() ? this.chat.connectionId() : null;
      const idle = !this.chat.busy() && !this.chat.syncingWorktree();
      untracked(() => {
        if (this.connection !== connection) this.reset(connection);
        if (connection && idle) void this.refresh();
      });
    });
  }

  protected async refresh(): Promise<void> {
    const connection = this.connection;
    if (!connection || !this.isCurrent(connection)) return;
    if (this.loading()) {
      this.refreshPending = true;
      return;
    }
    this.startRead();
    const path = this.selection()?.path;
    this.selection.set(path ? { path } : null);
    try {
      const value = await this.chat.worktreeChanges();
      if (!this.isCurrent(connection)) return;
      this.snapshot.set(value);
      if (path && value.files.some(file => file.path === path)) await this.readDiff(path, value.head, connection);
      else this.selection.set(null);
    } catch {
      if (!this.isCurrent(connection)) return;
      this.snapshot.set(null);
      this.error.set('apps.coding.changesUnavailable');
    } finally {
      this.finishRead(connection);
    }
  }

  protected async open(path: string, head: string): Promise<void> {
    const connection = this.connection;
    if (!connection || !this.isCurrent(connection) || this.loading()) return;
    this.startRead();
    this.selection.set({ path });
    try {
      await this.readDiff(path, head, connection);
    } finally {
      this.finishRead(connection);
    }
  }

  private async readDiff(path: string, head: string, connection: string): Promise<void> {
    try {
      const diff = await this.chat.worktreeDiff(path, head);
      if (this.isCurrent(connection)) this.selection.set({ path, diff, head });
    } catch {
      if (this.isCurrent(connection)) this.error.set('apps.coding.changeUnavailable');
    }
  }

  private isCurrent(connection: string): boolean {
    return (
      !this.destroy.destroyed &&
      this.connection === connection &&
      this.chat.connectionId() === connection &&
      this.chat.canReviewWorktree()
    );
  }

  private startRead(): void {
    this.loading.set(true);
    this.error.set(null);
  }

  private finishRead(connection: string): void {
    if (!this.isCurrent(connection)) return;
    this.loading.set(false);
    if (!this.refreshPending) return;
    this.refreshPending = false;
    void this.refresh();
  }

  private reset(connection: string | null): void {
    this.connection = connection;
    this.refreshPending = false;
    this.loading.set(false);
    this.error.set(null);
    this.snapshot.set(null);
    this.selection.set(null);
  }
}
