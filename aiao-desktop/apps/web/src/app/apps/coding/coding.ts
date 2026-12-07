import { PlatformLocation } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { DesktopData } from '../../data/desktop-data';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { ApplicationRegistry } from '../../services/application-registry';
import { DesktopAppServices } from '../../services/desktop-app-services';
import { GithubRepositoryStore } from '../../services/github-repository';
import { OverlayBindings } from '../../services/overlay-bindings';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { TrafficLights } from '../../shared/traffic-lights';
import { CODING_SESSION } from './coding-session';
import { committedOverlayVersions } from './overlay-cleanup';
import { OVERLAY_PREVIEW_BYTES, readOverlayContent } from './overlay-content';
import { overlayChanges } from './overlay-protocol';
import { overlayDatabase, type OverlayRow, type SavedCheckout } from './overlay-store';
import { workspaceNameIssue } from './workspace-name';

@Component({
  selector: 'app-remote-coding',
  imports: [TrafficLights],
  providers: [RemoteTargets],
  templateUrl: './coding.html',
  styleUrl: './coding.scss'
})
export class RemoteCodingApp {
  private readonly windows = inject(WindowManager);
  private readonly base = inject(PlatformLocation).getBaseHrefFromDOM();
  private readonly data = inject(DesktopData);
  private readonly bindings = inject(DesktopAppServices).get(OverlayBindings);
  private readonly catalog = inject(ApplicationRegistry).apps;
  private overlayBindStop?: () => void;
  private bindingKey?: string;
  private store?: ReturnType<typeof overlayDatabase>;
  private readonly result = signal<{
    scope: string;
    cursor: string;
    rows: readonly (OverlayRow & { remoteMissing: boolean })[];
  } | null>(null);
  private readonly choices = viewChild<ElementRef<HTMLFormElement>>('choices');
  private readonly services = inject(DesktopAppServices);
  private readonly repositories = computed(() =>
    this.chat.canInspect() ? this.services.get(GithubRepositoryStore) : null
  );
  protected readonly scope = computed(() => {
    const repository = this.chat.repository();
    return repository && this.matchingProjects().length ?
        JSON.stringify([this.chat.connectionId(), repository.origin, repository.branch])
      : null;
  });
  protected readonly liveScope = signal<string | null>(null);
  protected readonly previewLimit = OVERLAY_PREVIEW_BYTES;
  protected readonly preview = signal<{ scope: string; version: string; text: string } | null>(null);
  protected readonly savedCheckouts = signal<readonly SavedCheckout[]>([]);
  protected readonly checkoutReadError = signal(false);
  protected readonly syncing = signal(false);
  protected readonly overlayError = signal(false);
  protected readonly overlayRows = computed(() =>
    this.result()?.scope === this.scope() ? (this.result()?.rows ?? []) : []
  );
  protected readonly registry = inject(RemoteTargets);
  protected readonly selectedTarget = signal('');
  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly questionHint = signal(false);
  protected readonly fileHint = signal<'fileNameInvalid' | 'fileContentTooLarge' | null>(null);

  protected readonly target = computed(() =>
    this.registry.entries().find(target => target.id === this.chat.targetId())
  );
  protected readonly codingTargets = computed(() =>
    this.registry.entries().filter(target => target.capabilities.includes('coding'))
  );
  protected readonly existingPairing = computed(() => {
    const target = this.codingTargets().find(item => item.id === this.selectedTarget());
    return !!target && this.chat.canReuse(target.address);
  });

  protected readonly matchingProjects = computed(() => {
    const identity = this.chat.repository();
    if (!identity) return [];
    return (
      this.repositories()
        ?.records()
        .filter(
          row =>
            row.owner &&
            row.repo &&
            row.branch === identity.branch &&
            `https://github.com/${row.owner.toLowerCase()}/${row.repo.toLowerCase()}` === identity.origin
        ) ?? []
    );
  });

  constructor() {
    effect(onCleanup => {
      const online = this.chat.ready();
      const targetId = online ? this.chat.targetId() : this.selectedTarget();
      const target = this.codingTargets().find(item => item.id === targetId && item.capabilities.includes('overlay'));
      const identity = online && this.chat.canInspect() ? this.chat.repository() : null;
      this.savedCheckouts.set([]);
      this.checkoutReadError.set(false);
      if (!target) return;
      let active = true;
      onCleanup(() => {
        active = false;
      });
      const store = (this.store ??= overlayDatabase(this.base, this.data.locationGuard));
      void store
        .checkouts(target.id, identity)
        .then(entries => {
          if (active) this.savedCheckouts.set(entries);
        })
        .catch(() => {
          if (active) this.checkoutReadError.set(true);
        });
    });
    effect(onCleanup => {
      const scope = this.scope();
      if (!scope || this.liveScope() !== scope) return;
      const timer = setInterval(() => void this.refreshOverlay(), 250);
      onCleanup(() => clearInterval(timer));
    });
    effect(() => {
      if (!this.chat.ready()) this.stopOverlayBinding();
    });
    effect(() => {
      if (!this.chat.pending()) {
        this.questionHint.set(false);
        this.fileHint.set(null);
      }
    });
    afterRenderEffect(() => this.choices()?.nativeElement.scrollIntoView({ block: 'nearest' }));
    inject(DestroyRef).onDestroy(() => {
      this.stopOverlayBinding();
      this.chat.disconnect();
      void this.store?.close();
    });
  }

  /** Aiao Code 工作台来源：宿主票据只接受来自这个来源的宿主页父窗口。 */
  protected workbenchOrigin(): string {
    const manifest = this.catalog()['vscode'];
    if (!manifest || manifest.kind !== 'web') throw new Error('Aiao Code 未登记');
    return new URL(manifest.web.url).origin;
  }

  protected openCheckout(projectId: string): void {
    this.windows.open('github', { projectId });
  }

  protected openClone(origin: string, branch: string): void {
    this.windows.open('github', { url: `${origin}/tree/${encodeURIComponent(branch)}`, force: true });
  }

  protected async openPreview(row: OverlayRow): Promise<void> {
    const scope = this.scope();
    if (!scope || this.syncing()) return;
    this.preview.set(null);
    this.syncing.set(true);
    this.overlayError.set(false);
    try {
      const bytes = await readOverlayContent(row, (offset, length) =>
        this.chat.readOverlay(row.path, row.version, offset, length)
      );
      if (this.scope() === scope)
        this.preview.set({ scope, version: row.version, text: new TextDecoder().decode(bytes) });
    } catch {
      this.overlayError.set(true);
    } finally {
      this.syncing.set(false);
    }
  }

  protected async refreshOverlay(): Promise<void> {
    const scope = this.scope();
    const repository = this.chat.repository();
    if (!scope || !repository || this.syncing()) return;
    const isCurrent = () => this.scope() === scope && this.chat.repository() === repository;
    this.syncing.set(true);
    this.overlayError.set(false);
    try {
      const cursor = this.result()?.scope === scope ? this.result()?.cursor : undefined;
      const changes = overlayChanges(await this.chat.pullOverlay(cursor), repository);
      if (!isCurrent()) return;
      const store = (this.store ??= overlayDatabase(this.base, this.data.locationGuard));
      const key = JSON.stringify([this.chat.targetId(), repository.origin, repository.branch]);
      const unchanged = !changes.full && !changes.rows.length && !changes.removed.length;
      let rows =
        unchanged ? (this.result()?.rows ?? []) : await store.apply(key, changes.full, changes.rows, changes.removed);
      if (!isCurrent()) return;
      const [project, another] = this.matchingProjects();
      if (project && !another && rows.length) {
        const { GithubWorkspace } = await import('../../services/github-workspace');
        const paths = rows
          .filter(row => row.change === 'deleted' && !row.remoteMissing && row.baseCommit === changes.baseCommit)
          .map(row => row.path);
        const head = await this.services
          .get(GithubWorkspace)
          .overlayHead(project.projectId, repository, { paths, baseCommit: changes.baseCommit });
        const clean = head ? await committedOverlayVersions(rows, head, changes.baseCommit) : [];
        if (!isCurrent()) return;
        if (clean.length) rows = await store.clearCommitted(key, new Map(clean.map(row => [row.path, row.version])));
      }
      if (!isCurrent()) return;
      const preview = this.preview();
      if (preview && !rows.some(row => row.version === preview.version)) this.preview.set(null);
      this.result.set({ scope, cursor: changes.cursor, rows });
      this.chat.confirmOverlay(repository, changes);
      this.updateOverlayBinding(project, !!another);
    } catch {
      this.liveScope.set(null);
      this.overlayError.set(true);
    } finally {
      this.syncing.set(false);
    }
  }

  protected statusText(key: string): string {
    return this.i18n.t(`apps.coding.${key}`);
  }

  protected connect(port: HTMLInputElement, code: HTMLInputElement): void {
    const value = code.value;
    code.value = '';
    const id = this.selectedTarget();
    if (id) void this.chat.connectTarget(this.registry, id, value);
    else void this.chat.connect(port.value, value);
  }

  protected answer(form: HTMLFormElement): void {
    const data = new FormData(form);
    const answers = Object.fromEntries(
      (this.chat.pending()?.questions ?? []).map((q, i) => [q.question, data.getAll(`q${i}`).join(', ')])
    );
    if (Object.values(answers).every(Boolean)) {
      this.questionHint.set(false);
      this.chat.answer(answers);
    } else this.questionHint.set(true);
  }

  /** 文件确认卡在提交前按网关同口径校验文件名与内容字节数，避免「允许」被静默拒绝。 */
  protected submitFile(form: HTMLFormElement): void {
    const data = new FormData(form);
    const name = String(data.get('filename') ?? '');
    const content = String(data.get('content') ?? '');
    const issue = workspaceNameIssue(name, content);
    if (issue) {
      this.fileHint.set(issue);
      return;
    }
    this.fileHint.set(null);
    this.chat.answer({ action: 'allow', name, content, remember: data.get('remember') === 'on' });
  }

  private stopOverlayBinding(): void {
    this.overlayBindStop?.();
    this.overlayBindStop = undefined;
    this.bindingKey = undefined;
  }

  /** 只有一个本地项目与远程仓库配对时，向工作台推回显绑定；断开或配对消失时撤下。 */
  private updateOverlayBinding(project: { projectId: string } | undefined, ambiguous: boolean): void {
    if (!project || ambiguous) return this.stopOverlayBinding();
    const gatewayOrigin = this.chat.gatewayUrl();
    if (!gatewayOrigin) return;
    const key = JSON.stringify([project.projectId, gatewayOrigin]);
    if (key === this.bindingKey) return;
    this.bindingKey = key;
    this.overlayBindStop = this.bindings.bind({
      projectId: project.projectId,
      gatewayOrigin,
      workbenchOrigin: this.workbenchOrigin(),
      issue: () => this.chat.hostTicket(this.workbenchOrigin())
    });
  }
}
