import { PlatformLocation } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  untracked,
  viewChild,
  viewChildren
} from '@angular/core';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@ui-sdk/angular/select';
import { DesktopData } from '../../data/desktop-data';
import { Preferences } from '../../data/preferences';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { ApplicationRegistry } from '../../services/application-registry';
import { autoConnectWithRememberedPairing, CladuePairing } from '../../services/cladue-pairing';
import { DesktopAppServices } from '../../services/desktop-app-services';
import { DesktopWindow } from '../../services/desktop-window';
import { GithubRepositoryStore } from '../../services/github-repository';
import { OverlayBindings } from '../../services/overlay-bindings';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { CollapsibleSidebar } from '../../shared/collapsible-sidebar';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { CodingChanges } from './coding-changes';
import { CodingEditReview } from './coding-edit-review';
import { CodingEnvironment } from './coding-environment';
import { CodingEnvironmentDialog } from './coding-environment-dialog';
import { checkoutVersionKey, type CheckoutVersion } from './coding-file-checkout';
import { fileMentionAt, matchingFileMentions, replaceFileMention, type FileMention } from './coding-file-mention';
import { CodingFiles } from './coding-files';
import { CodingFolderPicker } from './coding-folder-picker';
import { folderName, folderRecents } from './coding-folders';
import { CodingHistorySearch } from './coding-history-search';
import { CodingModelControls } from './coding-model-controls';
import { CODING_PROMPT_LIMIT, CODING_SESSION, type CodingReply, type WorktreeSyncFailure } from './coding-session';
import { CodingSessionList } from './coding-session-list';
import { CodingSessionTitle } from './coding-session-title';
import { CodingSettings } from './coding-settings';
import { CodingTranscriptActivity } from './coding-transcript-activity';
import { CodingTurnDetails } from './coding-turn-details';
import { contextPercent } from './coding-turn-info';
import { committedOverlayVersions } from './overlay-cleanup';
import { OVERLAY_PREVIEW_BYTES, readOverlayContent } from './overlay-content';
import { overlayChanges } from './overlay-protocol';
import { overlayDatabase, type OverlayRow, type SavedCheckout } from './overlay-store';
import { workspaceNameIssue } from './workspace-name';

/** 会话侧栏初宽与主工作区（对话 + 文件面板）的最小宽。 */
const RAIL_DEFAULT_WIDTH = 220;
const MIN_CONTENT_WIDTH = 320;
const hasPreferenceValue = (value: unknown): value is unknown => value !== undefined;

@Component({
  selector: 'app-remote-coding',
  imports: [
    CodingChanges,
    CodingEditReview,
    CodingEnvironment,
    CodingEnvironmentDialog,
    CodingFiles,
    CodingFolderPicker,
    CodingHistorySearch,
    CodingModelControls,
    CodingSessionList,
    CodingSessionTitle,
    CodingSettings,
    CodingTranscriptActivity,
    CodingTurnDetails,
    FocusTrap,
    Icon,
    Select,
    SelectContent,
    SelectItem,
    SelectItemIndicator,
    SelectLabel,
    SelectTrigger,
    SelectValue,
    TrafficLights
  ],
  providers: [RemoteTargets, CladuePairing],
  host: { '(keydown)': 'workspaceKeys($event)' },
  templateUrl: './coding.html',
  styleUrls: [
    './coding-conversation.scss',
    './coding.scss',
    './coding-start.scss',
    './coding-composer.scss',
    './coding-workspace.scss',
    './coding-workspace-dialog.scss',
    './coding-file-mention.scss'
  ]
})
export class RemoteCodingApp {
  private readonly windows = inject(WindowManager);
  private readonly win = inject(DesktopWindow);
  private readonly document = inject(DOCUMENT);
  private readonly layout = viewChild.required<ElementRef<HTMLElement>>('layout');
  private readonly layoutWidth = signal(this.win.initialBox.width);
  private readonly injector = inject(Injector);
  private readonly base = inject(PlatformLocation).getBaseHrefFromDOM();
  private readonly data = inject(DesktopData);
  private readonly preferences = inject(Preferences);
  private readonly folderPreferencesReady = signal(false);
  private readonly folderPreferencesKey = computed(() => {
    if (!this.chat.ready() || !this.chat.projectSelection()) return null;
    const target = this.target();
    if (this.chat.targetId() && !target) return null;
    const scope = target ? [target.id, target.address] : ['loopback', this.chat.localPort()];
    return `cladue.folders.v1:${JSON.stringify(scope)}`;
  });
  private restoredFolderScope: string | undefined;
  private readonly focusFolder = signal<string | null>(null);
  private readonly bindings = inject(DesktopAppServices).get(OverlayBindings);
  private readonly catalog = inject(ApplicationRegistry).apps;
  private overlayBinding?: { key: string; connectionId: string; stop: () => void };
  private store?: ReturnType<typeof overlayDatabase>;
  private readonly result = signal<{
    scope: string;
    cursor: string;
    rows: readonly (OverlayRow & { remoteMissing: boolean })[];
  } | null>(null);
  private readonly transcript = viewChild<ElementRef<HTMLDivElement>>('transcript');
  private readonly message = viewChild<ElementRef<HTMLTextAreaElement>>('message');
  private readonly turnDetails = viewChild(CodingTurnDetails);
  private readonly contextButton = viewChild<ElementRef<HTMLButtonElement>>('contextButton');
  private readonly sessionRailButton = viewChild<ElementRef<HTMLButtonElement>>('sessionRailButton');
  private searchOpener?: HTMLElement;
  private readonly filesButton = viewChild<ElementRef<HTMLButtonElement>>('filesButton');
  private readonly changesButton = viewChild<ElementRef<HTMLButtonElement>>('changesButton');
  private readonly pairingForm = viewChild<ElementRef<HTMLFormElement>>('pairingForm');
  private readonly settingsButton = viewChild<ElementRef<HTMLButtonElement>>('settingsButton');
  private readonly environmentRow = viewChild(CodingEnvironment);
  private readonly environmentInfo = viewChild<ElementRef<HTMLDetailsElement>>('environmentInfo');
  private readonly environmentChoice = viewChild<ElementRef<HTMLButtonElement>>('environmentChoice');
  private readonly workspaceButton = viewChild<ElementRef<HTMLButtonElement>>('workspaceButton');
  private readonly environmentShortcuts = viewChildren<ElementRef<HTMLButtonElement>>('environmentShortcut');
  private readonly environmentPicker = signal<{ from: 'start' | 'composer' | 'workspace'; shortcut?: string } | null>(
    null
  );
  private following = true;
  private renderedSession: string | null = null;
  private historyPrepend: { height: number; count: number } | null = null;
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
  protected readonly checkoutHeads = signal<ReadonlyMap<string, CheckoutVersion | null>>(new Map());
  protected readonly checkoutVersionKey = checkoutVersionKey;
  protected readonly worktreeSyncResult = signal<'done' | WorktreeSyncFailure | null>(null);
  protected readonly desktopImport = signal<'running' | 'done' | 'not_published' | 'unavailable' | null>(null);
  protected readonly syncing = signal(false);
  protected readonly overlayError = signal(false);
  protected readonly overlayRows = computed(() =>
    this.result()?.scope === this.scope() ? (this.result()?.rows ?? []) : []
  );
  protected readonly registry = inject(RemoteTargets);
  protected readonly pairing = inject(CladuePairing);
  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly rememberedPairing = this.pairing.record;
  protected readonly selectedTarget = linkedSignal(() => this.chat.targetId() ?? '');
  protected readonly changingEnvironment = computed(() => this.environmentPicker() !== null);
  protected readonly composerAvailable = computed(
    () =>
      this.chat.ready() &&
      this.chat.canSubmitToProject() &&
      !this.chat.busy() &&
      !this.chat.syncingWorktree() &&
      !this.changingEnvironment()
  );
  protected readonly promptLimit = CODING_PROMPT_LIMIT;
  protected readonly mention = signal<FileMention | null>(null);
  protected readonly mentionOpen = computed(
    () => this.composerAvailable() && this.chat.canBrowseWorktree() && this.mention() !== null
  );
  protected readonly mentionIndex = signal<readonly string[] | 'unavailable' | null>(null);
  protected readonly mentionChoices = computed(() => {
    const paths = this.mentionIndex();
    const mention = this.mention();
    return paths && paths !== 'unavailable' && mention ? matchingFileMentions(paths, mention.query) : [];
  });
  protected readonly mentionSelection = linkedSignal(() => {
    this.mentionChoices();
    return -1;
  });
  /** 会话侧栏宽度：Finder 式拖拽调宽、snap 收起与窗缘拖出。 */
  protected readonly sidebar = new CollapsibleSidebar(this.layoutWidth, MIN_CONTENT_WIDTH, RAIL_DEFAULT_WIDTH);
  protected readonly settingsVisible = signal(false);
  protected readonly environmentDialog = signal(false);
  protected readonly workspaceAvailable = computed(() => this.chat.canInspect() || this.savedCheckouts().length > 0);
  protected readonly workspaceEntry = linkedSignal<'workspace' | 'hostProject' | null>(() => {
    this.chat.connectionId();
    return null;
  });
  protected readonly workspaceVisible = computed(() => this.workspaceEntry() !== null);
  protected readonly sidePanel = signal<'auto' | 'session' | 'changes' | 'files' | null>('auto');
  protected readonly inspectorExpanded = linkedSignal(() => {
    this.sidePanel();
    this.chat.connectionId();
    this.chat.pending();
    return false;
  });
  protected readonly changesVisible = computed(() => this.chat.canReviewWorktree() && this.sidePanel() === 'changes');
  protected readonly filesVisible = computed(() => this.chat.canBrowseWorktree() && this.sidePanel() === 'files');
  protected readonly hasConversation = computed(() => !!this.chat.selected() || this.visibleReplies().length > 0);
  protected readonly sessionInfo = computed<Pick<CodingReply, 'environment' | 'context'> | undefined>(
    () => this.visibleReplies().at(-1) ?? this.chat.playback().findLast(message => message.role === 'assistant')
  );
  protected readonly contextPercent = computed(() => contextPercent(this.sessionInfo()?.context));
  protected readonly sessionRailVisible = computed(() => {
    const panel = this.sidePanel();
    return !this.changingEnvironment() && (panel === 'session' || (panel === 'auto' && this.hasConversation()));
  });
  protected readonly hasSidePanel = computed(
    () => this.sessionRailVisible() || this.changesVisible() || this.filesVisible()
  );
  protected readonly searchVisible = signal(false);
  /** 盖住整个编码窗口的弹窗打开时，下面的界面整体 inert：Tab 与读屏都到不了被遮住的控件。 */
  protected readonly appModalVisible = computed(
    () => this.searchVisible() || this.workspaceVisible() || this.settingsVisible() || this.environmentDialog()
  );
  protected readonly proposedContent = linkedSignal(() => this.chat.pending()?.file?.content ?? '');
  protected readonly visibleReplies = this.chat.visibleReplies;
  protected readonly newSessionView = computed(
    () => this.chat.ready() && !this.changingEnvironment() && !this.hasConversation()
  );
  protected readonly hasThinking = computed(
    () =>
      this.visibleReplies().some(row => row.thinking?.length) || this.chat.playback().some(row => row.thinking?.length)
  );
  protected readonly transcriptView = linkedSignal<boolean, 'normal' | 'thinking' | 'verbose'>({
    source: this.hasThinking,
    computation: (hasThinking, previous) => {
      const view = previous?.value ?? 'normal';
      return !hasThinking && view === 'thinking' ? 'normal' : view;
    }
  });
  protected readonly activeSession = computed(
    () => this.chat.selected() ?? this.visibleReplies().findLast(reply => reply.sessionId)?.sessionId
  );
  protected readonly sessionTitle = computed(() => {
    const active = this.activeSession();
    return (
      (active ? this.chat.renamedTitles().get(active) : undefined) ??
      this.chat.selectedTitle() ??
      this.chat.sessions()?.find(item => item.id === active)?.title ??
      this.visibleReplies()[0]?.prompt
    );
  });
  protected readonly questionHint = signal(false);
  protected readonly fileHint = signal<'fileNameInvalid' | 'fileContentTooLarge' | null>(null);

  protected readonly target = computed(() =>
    this.registry.entries().find(target => target.id === this.chat.targetId())
  );
  protected readonly codingTargets = computed(() =>
    this.registry.entries().filter(target => target.capabilities.includes('coding'))
  );
  protected readonly workingFolder = computed(() => {
    if (this.chat.projectSelection()) {
      return (
        this.chat.projects().find(folder => folder.id === this.chat.projectId())?.name ??
        this.i18n.t('apps.coding.chooseFolder')
      );
    }
    const path = this.chat.worktreePath();
    return path ? folderName(path) : this.i18n.t('apps.coding.gatewayWorkspace');
  });
  protected readonly recentFolders = computed(() => {
    const key = this.folderPreferencesKey();
    return key ? folderRecents(this.preferences.get(key, hasPreferenceValue)) : [];
  });
  protected readonly suggestedEnvironments = computed(() => {
    const targets = this.codingTargets();
    return targets
      .filter(target => target.id !== this.chat.targetId())
      .slice(-2)
      .reverse()
      .map(target => ({
        ...target,
        addressVisible: targets.some(other => other.id !== target.id && other.name === target.name)
      }));
  });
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

  protected readonly desktopProjects = computed(() => this.repositories()?.records() ?? []);
  protected readonly selectedDesktopProject = linkedSignal({
    source: () => ({
      connection: this.chat.connectionId(),
      projects: this.desktopProjects(),
      matching: this.matchingProjects()
    }),
    computation: (current, previous) => {
      const selected = previous?.value;
      if (
        previous?.source.connection === current.connection &&
        selected &&
        current.projects.some(project => project.projectId === selected)
      )
        return selected;
      return current.matching[0]?.projectId ?? '';
    }
  });
  protected readonly visibleDesktopProjects = computed(() =>
    this.matchingProjects().filter(project => project.projectId === this.selectedDesktopProject())
  );
  protected readonly unmatchedDesktopProject = computed(() => {
    const selected = this.selectedDesktopProject();
    if (!selected || this.visibleDesktopProjects().length) return null;
    return this.desktopProjects().find(project => project.projectId === selected) ?? null;
  });

  protected readonly localFileCheckout = computed(() => {
    const [project, other] = this.matchingProjects();
    return project && !other ? this.checkoutHeads().get(project.projectId) : undefined;
  });

  constructor() {
    void this.preferences.ready.then(
      () => this.folderPreferencesReady.set(true),
      () => undefined
    );
    /* CODING_SESSION 是环境级单例、工厂看不到组件层的配对记录器：窗口构造时绑定一次。 */
    this.chat.attachPairing(this.pairing);
    /* connecting 也算占用：多窗口（会话恢复/连开两窗）都跑自动连接时，后开的窗口不拆前一窗口在途的配对。 */
    autoConnectWithRememberedPairing(
      this.pairing,
      () => this.chat.ready() || this.chat.status() === 'connecting',
      record => this.chat.connectRememberedPairing(this.registry, record)
    );
    effect(onCleanup => {
      const open = this.mentionOpen();
      this.chat.connectionId();
      this.mentionIndex.set(null);
      if (!open) return;
      let current = true;
      onCleanup(() => {
        current = false;
      });
      void this.chat.worktreeFiles().then(
        index => {
          if (current) this.mentionIndex.set(index.paths);
        },
        () => {
          if (current) this.mentionIndex.set('unavailable');
        }
      );
    });
    effect(onCleanup => {
      const repository = this.chat.repository();
      const projects = this.matchingProjects();
      this.checkoutHeads.set(new Map());
      if (!repository || !this.chat.taskWorktree() || !projects.length) return;
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      void this.watchCheckoutHeads(
        projects.map(project => project.projectId),
        repository,
        controller.signal
      );
    });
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
      const connectionId = this.chat.connectionId();
      this.worktreeSyncResult.set(null);
      this.desktopImport.set(null);
      if (this.overlayBinding && this.overlayBinding.connectionId !== connectionId) this.stopOverlayBinding();
    });
    effect(() => {
      if (!this.chat.pending()) {
        this.questionHint.set(false);
        this.fileHint.set(null);
      }
    });
    effect(() => {
      this.chat.connectionId();
      if (this.chat.ready() && this.chat.taskWorktree()) untracked(() => this.chat.inspectRepository());
    });
    effect(() => {
      if (
        this.chat.ready() &&
        this.chat.canSubmitToProject() &&
        this.chat.canSwitchSession() &&
        this.chat.recentHistoryStale()
      ) {
        untracked(() => this.chat.listSessions());
      }
    });
    effect(() => {
      if (!this.chat.ready()) this.closeSearch();
    });
    effect(() => this.restoreLastFolder());
    effect(() => {
      const id = this.focusFolder();
      if (!id || this.chat.projectSwitching()) return;
      this.focusFolder.set(null);
      if (this.chat.projectId() !== id) return;
      untracked(() => this.prepareSessionView());
      afterNextRender(
        () => {
          if (!this.searchVisible()) this.focusComposer();
        },
        { injector: this.injector }
      );
    });
    afterRenderEffect(() => {
      const area = this.transcript()?.nativeElement;
      this.visibleReplies();
      const count = this.chat.playback().length;
      const selected = this.chat.selected();
      if (selected && selected !== this.renderedSession && this.chat.canReadLatestHistory()) this.following = true;
      this.renderedSession = selected;
      if (!area) return;
      const prepend = this.historyPrepend;
      if (prepend && !this.chat.loadingHistory()) {
        this.historyPrepend = null;
        if (count > prepend.count) area.scrollTop += area.scrollHeight - prepend.height;
        return;
      }
      if (this.following) area.scrollTop = area.scrollHeight;
    });
    afterRenderEffect(() => this.choices()?.nativeElement.scrollIntoView({ block: 'nearest' }));
    afterRenderEffect(() => {
      const picker = this.environmentPicker();
      const form = this.pairingForm()?.nativeElement;
      if (!picker || !form) return;
      const field =
        picker.shortcut ?
          'input[type="password"]:enabled, button[type="submit"]:enabled'
        : 'button[role="combobox"]:enabled, input[inputmode="numeric"]:enabled';
      form.querySelector<HTMLElement>(field)?.focus();
    });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const layout = this.layout().nativeElement;
      const layoutObserver = new ResizeObserver(() => this.layoutWidth.set(layout.clientWidth));
      layoutObserver.observe(layout);
      destroyRef.onDestroy(() => layoutObserver.disconnect());
    });
    destroyRef.onDestroy(() => {
      this.stopOverlayBinding();
      this.chat.searchSessions('');
      this.chat.cancelEnvironmentSwitch();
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

  protected openFileCheckout(): void {
    const [project, other] = this.matchingProjects();
    if (project && !other) this.openCheckout(project.projectId);
  }

  protected async syncDesktopProject(projectId: string): Promise<void> {
    const repository = this.chat.repository();
    const checkout = this.checkoutHeads().get(projectId);
    if (!repository || !checkout?.upstream || !this.matchingProjects().some(project => project.projectId === projectId))
      return;
    this.worktreeSyncResult.set(null);
    const connection = this.chat.connectionId();
    const result = await this.chat.syncWorktree(repository, checkout.upstream);
    if (this.chat.connectionId() === connection) this.worktreeSyncResult.set(result === true ? 'done' : result);
  }

  protected async pullHostProject(projectId: string): Promise<void> {
    const repository = this.chat.repository();
    if (!repository || this.desktopImport() === 'running') return;
    const project = this.matchingProjects().find(item => item.projectId === projectId);
    if (!project?.owner || !project.repo) return;
    const connection = this.chat.connectionId();
    this.desktopImport.set('running');
    try {
      const { GithubWorkspace } = await import('../../services/github-workspace');
      const workspace = this.services.get(GithubWorkspace);
      const data = await workspace.connection.remote.open(project.owner, project.repo, repository.branch);
      if (connection !== this.chat.connectionId()) return;
      if (this.chat.repository() !== repository) {
        this.desktopImport.set('unavailable');
        return;
      }
      if (data.record.remoteHead !== repository.baseCommit) {
        this.desktopImport.set('not_published');
        return;
      }
      await workspace.pull(projectId, data);
      if (connection === this.chat.connectionId()) this.desktopImport.set('done');
    } catch {
      if (connection === this.chat.connectionId()) this.desktopImport.set('unavailable');
    }
  }

  protected openLocalFile(path: string): void {
    const [project, other] = this.matchingProjects();
    if (!project || other) return;
    this.windows.open('vscode', { projectId: project.projectId, workspaceName: project.name, workspaceFile: path });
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

  protected toggleSearch(): void {
    if (this.searchVisible()) return this.closeSearch();
    if (!this.chat.ready() || this.changingEnvironment() || this.settingsVisible() || this.environmentDialog()) return;
    const active = this.document.activeElement;
    this.searchOpener =
      active instanceof HTMLElement && this.layout().nativeElement.contains(active) ? active : undefined;
    this.searchVisible.set(true);
    if (!this.chat.sessions()) this.chat.listSessions();
  }

  protected closeSearch(restoreFocus = true): void {
    if (!this.searchVisible()) return;
    const opener = this.searchOpener;
    this.searchOpener = undefined;
    this.searchVisible.set(false);
    if (restoreFocus && opener) {
      afterNextRender(
        () => {
          if (!this.searchVisible() && opener.isConnected) opener.focus({ preventScroll: true });
        },
        { injector: this.injector }
      );
    }
  }

  protected loadMoreSessions(): void {
    this.chat.listSessions(this.chat.sessions()?.length ?? 0);
  }

  protected chooseFolder(id: string): void {
    if (id === this.chat.projectId()) return;
    if (this.chat.selectProject(id)) this.focusFolder.set(id);
  }

  protected openSession(id: string): void {
    if (!this.chat.canSwitchSession() || this.changingEnvironment()) return;
    this.prepareSessionView();
    this.chat.openSession(id);
    if (!this.searchVisible()) return;
    this.closeSearch(false);
    afterNextRender(() => this.focusComposer(), { injector: this.injector });
  }

  protected navigateSession(direction: -1 | 1): void {
    if (this.changingEnvironment() || !this.chat.navigateSession(direction)) return;
    this.prepareSessionView();
  }

  protected loadMoreMessages(id: string): void {
    const area = this.transcript()?.nativeElement;
    if (!area || !this.chat.loadMoreMessages(id) || !this.chat.canReadLatestHistory()) return;
    this.following = false;
    this.historyPrepend = { height: area.scrollHeight, count: this.chat.playback().length };
  }

  protected newSession(): void {
    if (!this.chat.newSession()) return;
    this.sidePanel.set('auto');
    this.inspectorExpanded.set(false);
    this.mention.set(null);
    this.historyPrepend = null;
    this.following = true;
    this.closeSearch(false);
    afterNextRender(() => this.focusComposer(), { injector: this.injector });
  }

  protected addFileReference(draft: string): void {
    const message = this.message()?.nativeElement;
    if (!message || !this.composerAvailable()) return;
    this.mention.set(null);
    this.chat.setDraft(draft);
    message.value = draft;
    const focus = () => {
      message.focus();
      message.setSelectionRange(draft.length, draft.length);
    };
    if (this.inspectorExpanded()) {
      this.inspectorExpanded.set(false);
      afterNextRender(focus, { injector: this.injector });
    } else focus();
  }

  protected toggleInspectorSize(): void {
    if (this.chat.pending()) return;
    this.inspectorExpanded.update(expanded => !expanded);
  }

  protected closeInspector(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    if (this.inspectorExpanded()) {
      this.inspectorExpanded.set(false);
      return;
    }
    const button = this.filesVisible() ? this.filesButton() : this.changesButton();
    this.sidePanel.set(null);
    button?.nativeElement.focus();
  }

  protected toggleSessionRail(): void {
    if (this.sessionRailVisible()) this.dismissSessionRail();
    else this.sidePanel.set('session');
  }

  protected openContext(): void {
    const details = this.turnDetails();
    if (details) return details.focusContext();
    this.sidePanel.set('session');
    afterNextRender(() => this.turnDetails()?.focusContext(), { injector: this.injector });
  }

  protected closeSessionRail(): void {
    this.dismissSessionRail();
    (this.contextButton() ?? this.sessionRailButton())?.nativeElement.focus();
  }

  protected openWorkspace(): void {
    this.workspaceEntry.set('workspace');
    if (this.chat.taskWorktree() || !this.chat.repository()) this.chat.inspectRepository();
  }

  protected closeWorkspace(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    this.workspaceEntry.set(null);
    afterNextRender(() => this.workspaceButton()?.nativeElement.focus({ preventScroll: true }), {
      injector: this.injector
    });
  }

  protected trackScroll(area: HTMLDivElement): void {
    this.following = area.scrollHeight - area.scrollTop - area.clientHeight < 32;
  }

  protected selectTranscriptView(view: string): void {
    if (view === 'normal' || view === 'verbose' || (view === 'thinking' && this.hasThinking())) {
      this.transcriptView.set(view);
    }
  }

  protected workspaceKeys(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || this.workspaceVisible()) return;
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'o' && event.ctrlKey && !event.metaKey && this.chat.ready()) {
      event.preventDefault();
      event.stopPropagation();
      const mode = this.transcriptView();
      this.transcriptView.set(
        mode === 'verbose' ? 'normal'
        : mode === 'normal' && this.hasThinking() ? 'thinking'
        : 'verbose'
      );
      return;
    }
    if (key !== 'n' && !(key === 'k' && this.chat.ready())) return;
    event.preventDefault();
    event.stopPropagation();
    if (key === 'n') this.newSession();
    else this.toggleSearch();
  }

  protected composerInput(field: HTMLTextAreaElement, event: Event): void {
    this.chat.setDraft(field.value);
    if (!(event instanceof InputEvent && event.isComposing)) this.updateMention(field);
  }

  protected updateMention(field: HTMLTextAreaElement): void {
    if (!this.chat.canBrowseWorktree()) return;
    this.mention.set(fileMentionAt(field.value, field.selectionStart, field.selectionEnd));
  }

  protected chooseMention(field: HTMLTextAreaElement, path: string): void {
    if (!this.mentionOpen() || !this.mentionChoices().includes(path)) return;
    const mention = fileMentionAt(field.value, field.selectionStart, field.selectionEnd);
    if (!mention) return;
    const result = replaceFileMention(field.value, mention, path);
    if (!result) return;
    this.mention.set(null);
    this.chat.setDraft(result.text);
    field.value = result.text;
    field.setSelectionRange(result.caret, result.caret);
  }

  protected composerKeys(event: KeyboardEvent, field: HTMLTextAreaElement): void {
    if (event.isComposing || event.keyCode === 229) return;
    if (this.mentionOpen() && this.mentionKeys(event, field)) return;
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    this.send(field);
  }

  protected send(field: HTMLTextAreaElement): void {
    if (
      !this.chat.ready() ||
      this.changingEnvironment() ||
      this.chat.busy() ||
      this.chat.renaming() ||
      !field.value.trim() ||
      field.value.length > field.maxLength
    )
      return;
    if (this.chat.selected() && this.chat.loadingHistory()) return;
    this.mention.set(null);
    this.following = true;
    this.chat.submit(field.value);
  }

  protected statusText(key: string): string {
    return this.i18n.t(`apps.coding.${key}`);
  }

  protected focusComposer(): void {
    this.message()?.nativeElement.focus();
  }

  protected changeEnvironment(from: 'start' | 'composer' | 'workspace', shortcut?: string): void {
    if (!this.chat.ready() || !this.chat.canSwitchSession()) return;
    const environment = this.environmentInfo()?.nativeElement;
    if (environment) environment.open = false;
    this.workspaceEntry.set(null);
    this.chat.cancelEnvironmentSwitch();
    this.selectedTarget.set(shortcut ?? this.chat.targetId() ?? '');
    this.environmentPicker.set({ from, shortcut });
  }

  /** 环境菜单选中：本机（null）聚焦输入或切回本机选项，远程目标进入配对流程。 */
  protected environmentChosen(id: string | null): void {
    if (id === null) {
      if (this.chat.ready()) this.focusComposer();
      else this.selectedTarget.set('');
      return;
    }
    if (this.chat.ready()) this.changeEnvironment('start', id);
    else this.selectedTarget.set(id);
  }

  /** 「新建环境」里选择使用这台电脑：已在本机就聚焦输入，否则切换到本机网关配对。 */
  protected useLocalEnvironment(): void {
    if (this.chat.ready()) {
      if (this.chat.targetId() === null) this.focusComposer();
      else this.changeEnvironment('start');
    } else {
      this.selectedTarget.set('');
    }
  }

  /** 「新建环境」对话框选择使用这台电脑：收起对话框，等背景解除 inert 后再走本机流程（聚焦输入框才生效）。 */
  protected chooseLocalEnvironment(): void {
    this.environmentDialog.set(false);
    afterNextRender(() => this.useLocalEnvironment(), { injector: this.injector });
  }

  protected openEnvironmentDialog(): void {
    this.closeSearch(false);
    this.environmentDialog.set(true);
  }

  /** 关闭「新建环境」对话框，焦点回到打开它的环境行。 */
  protected closeEnvironmentDialog(): void {
    this.environmentDialog.set(false);
    afterNextRender(() => this.environmentRow()?.focus(), { injector: this.injector });
  }

  protected cancelEnvironmentChange(event?: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event?.preventDefault();
    event?.stopPropagation();
    const picker = this.environmentPicker();
    this.chat.cancelEnvironmentSwitch();
    this.environmentPicker.set(null);
    this.selectedTarget.set(this.chat.targetId() ?? '');
    if (event && picker?.from === 'workspace') {
      this.workspaceEntry.set('hostProject');
      return;
    }
    afterNextRender(() => (event ? this.restoreEnvironmentFocus(picker) : this.focusComposer()), {
      injector: this.injector
    });
  }

  /**
   * 配对表单里的 Escape：取消进行中的环境切换；目标下拉用 Escape 关闭后触发器仍持焦点，
   * @ui-sdk 会继续拦截它之外的下一次按压（click 在捕获阶段被吞掉），且关闭时会异步把焦点
   * 还给触发器——这里分几拍让触发器失焦，把异步抢回的焦点也释放掉。
   * 非切换态不要 preventDefault：@ui-sdk 在文档级还有一条只在未 preventDefault 时执行的
   * Escape 关闭路径，preventDefault 会让下拉关闭不彻底（焦点留在内容上、拦截不释放）。
   */
  protected escapeOnPairingForm(event: Event): void {
    const trigger = this.pairingForm()?.nativeElement.querySelector<HTMLButtonElement>('.coding-select-trigger');
    if (this.changingEnvironment()) this.cancelEnvironmentChange(event);
    if (!trigger) return;
    const release = (): void => {
      if (document.activeElement === trigger && !this.changingEnvironment()) trigger.blur();
    };
    release();
    setTimeout(release, 0);
    setTimeout(release, 60);
  }

  /** 打开应用内设置页：取消进行中的环境切换，窗口侧栏状态原样保留。 */
  protected openSettings(): void {
    if (this.changingEnvironment()) this.cancelEnvironmentChange();
    this.closeSearch(false);
    this.settingsVisible.set(true);
  }

  protected toggleSettings(): void {
    if (this.settingsVisible()) this.closeSettings();
    else this.openSettings();
  }

  protected closeSettings(): void {
    this.settingsVisible.set(false);
    afterNextRender(() => this.settingsButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected async connect(port: HTMLInputElement, code: HTMLInputElement): Promise<void> {
    const value = code.value;
    code.value = '';
    const id = this.selectedTarget() || null;
    if (this.chat.ready()) {
      if (await this.chat.switchEnvironment(this.registry, id, port.value, value)) this.cancelEnvironmentChange();
      return;
    }
    this.environmentPicker.set(null);
    if (id) void this.chat.connectTarget(this.registry, id, value);
    else void this.chat.connect(port.value, value);
  }

  /** 用记住的配对码重试连接。 */
  protected retryAutoConnect(): void {
    const record = this.pairing.record();
    if (!record || this.chat.ready() || this.chat.status() === 'connecting') return;
    void this.chat.connectRememberedPairing(this.registry, record);
  }

  protected focusApproval(): void {
    const form = this.choices()?.nativeElement;
    if (!form) return;
    form.scrollIntoView({ block: 'start' });
    form.focus({ preventScroll: true });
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
    const taskFile = this.chat.pending()?.file?.operation === 'worktree';
    const content = taskFile ? this.proposedContent() : String(data.get('content') ?? '');
    const issue =
      taskFile ?
        new TextEncoder().encode(content).length > 8192 ?
          'fileContentTooLarge'
        : null
      : workspaceNameIssue(name, content);
    if (issue) {
      this.fileHint.set(issue);
      return;
    }
    this.fileHint.set(null);
    this.chat.answer({ action: 'allow', name, content, remember: data.get('remember') === 'on' });
  }

  private dismissSessionRail(): void {
    this.sidePanel.set(this.hasConversation() ? null : 'auto');
  }

  private prepareSessionView(): void {
    this.inspectorExpanded.set(false);
    this.mention.set(null);
    this.historyPrepend = null;
    this.following = this.chat.canReadLatestHistory();
    const area = this.transcript()?.nativeElement;
    if (area && !this.following) area.scrollTop = 0;
  }

  private restoreEnvironmentFocus(picker: ReturnType<typeof this.environmentPicker>): void {
    if (picker?.from === 'start') {
      const shortcut = this.environmentShortcuts().find(button => button.nativeElement.value === picker.shortcut);
      (shortcut ?? this.environmentChoice())?.nativeElement.focus();
      return;
    }
    this.environmentInfo()?.nativeElement.querySelector('summary')?.focus();
  }

  private async watchCheckoutHeads(
    ids: readonly string[],
    identity: { origin: string; branch: string },
    signal: AbortSignal
  ): Promise<void> {
    const { GithubWorkspace } = await import('../../services/github-workspace');
    if (signal.aborted) return;
    const workspace = this.services.get(GithubWorkspace);
    const revisions = new Map<string, symbol>();
    const read = async (id: string) => {
      const request = Symbol();
      revisions.set(id, request);
      const result = await workspace.checkoutHead(id, identity).catch(() => null);
      if (signal.aborted || revisions.get(id) !== request) return;
      this.checkoutHeads.update(previous => new Map(previous).set(id, result));
    };
    const subscription = workspace.changes.subscribe(id => {
      if (ids.includes(id)) void read(id);
    });
    signal.addEventListener('abort', () => subscription.unsubscribe(), { once: true });
    for (const id of ids) void read(id);
  }

  private mentionKeys(event: KeyboardEvent, field: HTMLTextAreaElement): boolean {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return false;
    const choices = this.mentionChoices();
    if (event.key === 'Escape') this.mention.set(null);
    else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && choices.length) {
      const current = this.mentionSelection();
      const next =
        event.key === 'ArrowDown' ? current + 1
        : current < 0 ? choices.length - 1
        : current - 1;
      this.mentionSelection.set((next + choices.length) % choices.length);
    } else if (event.key === 'Enter' && choices.length) {
      this.chooseMention(field, choices[Math.max(0, this.mentionSelection())]);
    } else return false;
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  private restoreLastFolder(): void {
    const key = this.folderPreferencesKey();
    if (!key) {
      this.restoredFolderScope = undefined;
      return;
    }
    const projects = this.chat.projects();
    if (!this.folderPreferencesReady() || this.chat.projectStatus() || this.chat.projectSwitching() || !projects.length)
      return;
    const current = this.chat.projectId();
    const saved = this.recentFolders();
    if (current) {
      this.restoredFolderScope = key;
      if (saved[0] !== current) {
        void this.preferences
          .update(key, hasPreferenceValue, value => folderRecents(value, current))
          .catch(() => undefined);
      }
      return;
    }
    if (this.restoredFolderScope === key || !this.chat.canSwitchSession()) return;
    this.restoredFolderScope = key;
    const [latest] = saved;
    if (latest && projects.some(folder => folder.id === latest)) untracked(() => this.chat.selectProject(latest));
  }

  private stopOverlayBinding(): void {
    this.overlayBinding?.stop();
    this.overlayBinding = undefined;
  }

  /** 只有一个本地项目与远程仓库配对时，向工作台推回显绑定；断开或配对消失时撤下。 */
  private updateOverlayBinding(project: { projectId: string } | undefined, ambiguous: boolean): void {
    if (!project || ambiguous) return this.stopOverlayBinding();
    const gatewayOrigin = this.chat.gatewayUrl();
    const connectionId = this.chat.connectionId();
    if (!gatewayOrigin || !connectionId) return this.stopOverlayBinding();
    const key = JSON.stringify([project.projectId, connectionId]);
    if (key === this.overlayBinding?.key) return;
    this.stopOverlayBinding();
    const workbenchOrigin = this.workbenchOrigin();
    const stop = this.bindings.bind({
      projectId: project.projectId,
      gatewayOrigin,
      workbenchOrigin,
      issue: () =>
        this.chat.connectionId() === connectionId ?
          this.chat.hostTicket(workbenchOrigin)
        : Promise.reject(new Error('Gateway disconnected'))
    });
    this.overlayBinding = { key, connectionId, stop };
  }
}
