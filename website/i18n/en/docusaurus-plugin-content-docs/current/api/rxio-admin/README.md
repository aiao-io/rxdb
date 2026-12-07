# rxio-admin

Framework-independent admin-shell state for Aiao rxio. It provides preferences, themes, layouts, tabs, shortcuts, command palette state, storage helpers, widgets, and the shared i18n wiring used by the Angular, React, and Vue templates.

The package owns state and contracts. Framework packages render the shell and connect lifecycle events to their native reactive systems.

## Run a template from the workspace

```bash
pnpm nx serve rxio-admin-template-react
```

## Create the shared runtime

```ts
import { createAdminI18n } from '@aiao/rxio-admin';

const i18n = createAdminI18n();
```

An explicit `locale` wins over the device locale. When no explicit choice is stored, the runtime follows the host language and falls back to `zh-Hans`. The same contract is used by all three admin templates.

## Shell state

Use the exported shell, preference, layout, menu, tab, shortcut, palette, theme, and widget modules to build a custom admin surface. The state layer does not require a specific router or component library.

The `@aiao/rxio-admin/admin.css` export contains the shared shell styles. Add it only when using the package's visual primitives.

## Framework templates

- `@aiao/rxio-admin-angular` for Angular Signals and DI.
- `@aiao/rxio-admin-react` for React components and hooks.
- `@aiao/rxio-admin-vue` for Vue 3 components and composables.

The templates share application, model, backup, language, and preference behavior. Run core tests with:

```bash
pnpm  nx test rxio-admin --run
```

Read the [English admin-shell guide](https://rxio.aiao.io/en/docs/admin-shell/) and the [Chinese mirror](https://github.com/aiao-io/rxio/blob/main/packages/rxio-admin/README.zh-CN.md) for template setup.

Aiao rxio 管理后台的共享外壳状态。

## Classes

| Class                                                                   | Description                                                                    |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [FullscreenController](/api/rxio-admin/classes/FullscreenController.md) | 浏览器全屏控制，状态随 `fullscreenchange` 同步（Esc 退出也能感知）。           |
| [LockController](/api/rxio-admin/classes/LockController.md)             | 锁屏：遮住界面，密码解锁。                                                     |
| [PaletteController](/api/rxio-admin/classes/PaletteController.md)       | 命令面板控制器：多来源聚合、同步模糊过滤、异步源防抖与迟到结果保护、最近使用。 |
| [PreferencesStore](/api/rxio-admin/classes/PreferencesStore.md)         | 偏好状态树：深合并更新、按约束清洗、防抖持久化差异、跨标签同步。               |
| [ShellUi](/api/rxio-admin/classes/ShellUi.md)                           | 外壳瞬时界面状态的持有者与动作集合。                                           |
| [ShortcutRegistry](/api/rxio-admin/classes/ShortcutRegistry.md)         | 快捷键注册中心：统一监听、平台差异、输入框与输入法保护、偏好开关。             |
| [SidebarDrag](/api/rxio-admin/classes/SidebarDrag.md)                   | 一次侧栏宽度拖拽。                                                             |
| [Store](/api/rxio-admin/classes/Store.md)                               | 可写的响应式存储，按引用去重。                                                 |
| [TabsStore](/api/rxio-admin/classes/TabsStore.md)                       | 页签状态：打开 / 关闭 / 固定 / 排序 / 访问历史，并按偏好持久化到会话或本机。   |

## Interfaces

| Interface                                                                          | Description                                                                                  |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [AdminPreferences](/api/rxio-admin/interfaces/AdminPreferences.md)                 | 后台外壳的全局偏好树。                                                                       |
| [AdminShell](/api/rxio-admin/interfaces/AdminShell.md)                             | 后台外壳运行时：聚合偏好、主题、布局、页签、快捷键、命令面板与锁屏。三端绑定都是它的薄封装。 |
| [AdminShellOptions](/api/rxio-admin/interfaces/AdminShellOptions.md)               | 创建外壳的选项。                                                                             |
| [BootstrapScriptOptions](/api/rxio-admin/interfaces/BootstrapScriptOptions.md)     | [createBootstrapScript](/api/rxio-admin/functions/createBootstrapScript.md) 的选项。         |
| [BreadcrumbItem](/api/rxio-admin/interfaces/BreadcrumbItem.md)                     | 面包屑项。                                                                                   |
| [DrawerModelInput](/api/rxio-admin/interfaces/DrawerModelInput.md)                 | [buildDrawerModel](/api/rxio-admin/functions/buildDrawerModel.md) 的输入。                   |
| [DrawerRow](/api/rxio-admin/interfaces/DrawerRow.md)                               | 抽屉里的一行设置。                                                                           |
| [DrawerSection](/api/rxio-admin/interfaces/DrawerSection.md)                       | 抽屉里的一个分组。                                                                           |
| [DrawerTab](/api/rxio-admin/interfaces/DrawerTab.md)                               | 抽屉里的一个页签。                                                                           |
| [FormattedCombo](/api/rxio-admin/interfaces/FormattedCombo.md)                     | 格式化后的键帽。                                                                             |
| [FullscreenDocument](/api/rxio-admin/interfaces/FullscreenDocument.md)             | 全屏所需的文档能力，`document` 天然满足。                                                    |
| [KeyEventLike](/api/rxio-admin/interfaces/KeyEventLike.md)                         | 键盘事件的最小契约，`KeyboardEvent` 天然满足。                                               |
| [LayoutInput](/api/rxio-admin/interfaces/LayoutInput.md)                           | 推导布局所需的输入。                                                                         |
| [LayoutState](/api/rxio-admin/interfaces/LayoutState.md)                           | 推导出的布局，三端壳按它渲染，不再各自判断。                                                 |
| [LockControllerOptions](/api/rxio-admin/interfaces/LockControllerOptions.md)       | [LockController](/api/rxio-admin/classes/LockController.md) 的构造选项。                     |
| [MatchResult](/api/rxio-admin/interfaces/MatchResult.md)                           | 一次匹配的结果。                                                                             |
| [MediaQueryLike](/api/rxio-admin/interfaces/MediaQueryLike.md)                     | `MediaQueryList` 的最小契约。                                                                |
| [MenuNode](/api/rxio-admin/interfaces/MenuNode.md)                                 | 导航菜单节点。                                                                               |
| [PaletteControllerOptions](/api/rxio-admin/interfaces/PaletteControllerOptions.md) | [PaletteController](/api/rxio-admin/classes/PaletteController.md) 的构造选项。               |
| [PaletteEntry](/api/rxio-admin/interfaces/PaletteEntry.md)                         | 一条结果。                                                                                   |
| [PaletteGroup](/api/rxio-admin/interfaces/PaletteGroup.md)                         | 结果分组。                                                                                   |
| [PaletteItem](/api/rxio-admin/interfaces/PaletteItem.md)                           | 命令面板里的一条可执行项。                                                                   |
| [PaletteSource](/api/rxio-admin/interfaces/PaletteSource.md)                       | 结果来源。同步源提供全量候选由面板模糊过滤；异步源自行按查询返回（如全文搜索）。             |
| [PaletteState](/api/rxio-admin/interfaces/PaletteState.md)                         | 命令面板状态。                                                                               |
| [ParsedCombo](/api/rxio-admin/interfaces/ParsedCombo.md)                           | 解析后的组合键。                                                                             |
| [PasswordHasher](/api/rxio-admin/interfaces/PasswordHasher.md)                     | 密码哈希。                                                                                   |
| [PlatformSource](/api/rxio-admin/interfaces/PlatformSource.md)                     | `navigator` 里与平台判断相关的字段。                                                         |
| [PreferenceExtension](/api/rxio-admin/interfaces/PreferenceExtension.md)           | 业务自定义偏好：值存放在 `extension.<key>`。                                                 |
| [PreferenceItem](/api/rxio-admin/interfaces/PreferenceItem.md)                     | 一条偏好：对应偏好树里的一个叶子（专用控件对应其所属子树）。                                 |
| [PreferenceOption](/api/rxio-admin/interfaces/PreferenceOption.md)                 | 选项。`labelKey` 走翻译，`label` 是字面量（动态选项如时区、语言）。                          |
| [PreferencesHost](/api/rxio-admin/interfaces/PreferencesHost.md)                   | 偏好存储监听的宿主事件源，`window` 天然满足。                                                |
| [PreferencesStoreOptions](/api/rxio-admin/interfaces/PreferencesStoreOptions.md)   | [PreferencesStore](/api/rxio-admin/classes/PreferencesStore.md) 的构造选项。                 |
| [Rankable](/api/rxio-admin/interfaces/Rankable.md)                                 | 参与排序的候选。                                                                             |
| [Ranked](/api/rxio-admin/interfaces/Ranked.md)                                     | 排序后的候选。                                                                               |
| [ReadableStore](/api/rxio-admin/interfaces/ReadableStore.md)                       | 同步快照 + 订阅源。                                                                          |
| [ResolvedOption](/api/rxio-admin/interfaces/ResolvedOption.md)                     | 已翻译的选项。                                                                               |
| [RootBinding](/api/rxio-admin/interfaces/RootBinding.md)                           | 增量写入根节点属性与样式的绑定。                                                             |
| [RootTarget](/api/rxio-admin/interfaces/RootTarget.md)                             | 根节点（`<html>`）的最小契约。                                                               |
| [ShellCommand](/api/rxio-admin/interfaces/ShellCommand.md)                         | 注册到命令面板的命令。                                                                       |
| [ShellHost](/api/rxio-admin/interfaces/ShellHost.md)                               | 外壳依赖的浏览器宿主，缺省取全局对象；SSR 与测试可以不提供。                                 |
| [ShellTheme](/api/rxio-admin/interfaces/ShellTheme.md)                             | 主题控制。                                                                                   |
| [ShellUiState](/api/rxio-admin/interfaces/ShellUiState.md)                         | 外壳的瞬时界面状态，不持久化。                                                               |
| [ShortcutDefinition](/api/rxio-admin/interfaces/ShortcutDefinition.md)             | 一条快捷键的声明。                                                                           |
| [ShortcutInfo](/api/rxio-admin/interfaces/ShortcutInfo.md)                         | 界面列出的快捷键信息。                                                                       |
| [ShortcutKeyboardEvent](/api/rxio-admin/interfaces/ShortcutKeyboardEvent.md)       | 键盘事件，除按键信息外还需要能阻止默认行为。                                                 |
| [ShortcutPreferences](/api/rxio-admin/interfaces/ShortcutPreferences.md)           | 快捷键注册中心读写偏好的最小契约，`PreferencesStore` 天然满足。                              |
| [ShortcutTarget](/api/rxio-admin/interfaces/ShortcutTarget.md)                     | 可挂载键盘监听的目标，`window` / `document` 天然满足。                                       |
| [StorageLike](/api/rxio-admin/interfaces/StorageLike.md)                           | 键值字符串存储的最小契约，`Storage` 天然满足。                                               |
| [TabItem](/api/rxio-admin/interfaces/TabItem.md)                                   | 一个页签。                                                                                   |
| [TabsConfig](/api/rxio-admin/interfaces/TabsConfig.md)                             | 页签栏随偏好变化的配置。                                                                     |
| [TabsResult](/api/rxio-admin/interfaces/TabsResult.md)                             | 页签操作的结果：新状态，以及关闭当前页签后应跳转到的地址。                                   |
| [TabsState](/api/rxio-admin/interfaces/TabsState.md)                               | 页签状态。                                                                                   |
| [TabsStoreOptions](/api/rxio-admin/interfaces/TabsStoreOptions.md)                 | [TabsStore](/api/rxio-admin/classes/TabsStore.md) 的构造选项。                               |
| [TextSegment](/api/rxio-admin/interfaces/TextSegment.md)                           | 带高亮标记的文本片段。                                                                       |
| [ThemeOption](/api/rxio-admin/interfaces/ThemeOption.md)                           | 可选主题：名称与明暗。名称必须与应用样式里启用的主题一致。                                   |
| [TimezoneEntry](/api/rxio-admin/interfaces/TimezoneEntry.md)                       | 时区列表条目。                                                                               |
| [WatermarkOptions](/api/rxio-admin/interfaces/WatermarkOptions.md)                 | 水印平铺单元的参数。                                                                         |

## Type Aliases

| Type Alias                                                                       | Description                                                                                    |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [AdminMessageKey](/api/rxio-admin/type-aliases/AdminMessageKey.md)               | 外壳文案键。                                                                                   |
| [BreadcrumbStyle](/api/rxio-admin/type-aliases/BreadcrumbStyle.md)               | 面包屑风格。                                                                                   |
| [CloseOutcome](/api/rxio-admin/type-aliases/CloseOutcome.md)                     | 关闭类操作的返回值：字符串 = 应跳转的地址；`null` = 没有页签可去；`undefined` = 无需跳转。     |
| [ContentCompact](/api/rxio-admin/type-aliases/ContentCompact.md)                 | 内容区宽度约束。                                                                               |
| [DeepPartial](/api/rxio-admin/type-aliases/DeepPartial.md)                       | 深部分类型：数组字段整体替换，对象字段递归。                                                   |
| [ImportResult](/api/rxio-admin/type-aliases/ImportResult.md)                     | [PreferencesStore.importJson](/api/rxio-admin/classes/PreferencesStore.md#importjson) 的结果。 |
| [LayoutMode](/api/rxio-admin/type-aliases/LayoutMode.md)                         | 布局模式：侧栏 / 顶栏+侧栏 / 顶部导航 / 全屏内容。                                             |
| [MatchMedia](/api/rxio-admin/type-aliases/MatchMedia.md)                         | 创建 `MediaQueryLike` 的函数，`window.matchMedia` 天然满足。                                   |
| [MatchRange](/api/rxio-admin/type-aliases/MatchRange.md)                         | 命中区间，半开区间 `[start, end)`，以 UTF-16 下标计。                                          |
| [MenuAlign](/api/rxio-admin/type-aliases/MenuAlign.md)                           | 顶部导航菜单对齐方式。                                                                         |
| [NavigationStyle](/api/rxio-admin/type-aliases/NavigationStyle.md)               | 导航菜单风格。                                                                                 |
| [PreferenceConstraint](/api/rxio-admin/type-aliases/PreferenceConstraint.md)     | 叶子取值约束，由偏好 schema 派生。                                                             |
| [PreferenceConstraints](/api/rxio-admin/type-aliases/PreferenceConstraints.md)   | 路径（点分隔）到约束的映射。                                                                   |
| [PreferenceControl](/api/rxio-admin/type-aliases/PreferenceControl.md)           | 控件。通用控件按种类渲染；`themes` / `widgets` / `shortcuts` 是由外壳数据驱动的专用控件。      |
| [PreferenceOptions](/api/rxio-admin/type-aliases/PreferenceOptions.md)           | 选项：静态列表，或指向运行时来源。                                                             |
| [PreferenceOptionSource](/api/rxio-admin/type-aliases/PreferenceOptionSource.md) | 运行时才能确定的选项来源，由外壳按配置解析。                                                   |
| [PreferencePreview](/api/rxio-admin/type-aliases/PreferencePreview.md)           | 卡片选项的预览样式，由三端各自渲染。                                                           |
| [PreferenceTab](/api/rxio-admin/type-aliases/PreferenceTab.md)                   | 偏好抽屉的页签。                                                                               |
| [Radius](/api/rxio-admin/type-aliases/Radius.md)                                 | 主题圆角档位（rem）。                                                                          |
| [ResolvedControl](/api/rxio-admin/type-aliases/ResolvedControl.md)               | 已解析选项文案的控件，三端按 `kind` 渲染。                                                     |
| [ShortcutPlatform](/api/rxio-admin/type-aliases/ShortcutPlatform.md)             | 运行平台：决定 `Mod` 对应的修饰键与键帽写法。                                                  |
| [TabbarPersist](/api/rxio-admin/type-aliases/TabbarPersist.md)                   | 页签持久化位置：关闭 / 当前会话 / 本机长期。                                                   |
| [TabbarStyle](/api/rxio-admin/type-aliases/TabbarStyle.md)                       | 页签风格。                                                                                     |
| [TimezoneRegion](/api/rxio-admin/type-aliases/TimezoneRegion.md)                 | 时区地理分组。                                                                                 |
| [TransitionName](/api/rxio-admin/type-aliases/TransitionName.md)                 | 页面切换动画。                                                                                 |
| [WidgetKey](/api/rxio-admin/type-aliases/WidgetKey.md)                           | 顶栏部件键。                                                                                   |

## Variables

| Variable                                                                              | Description                                                                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [ADMIN\_I18N\_NAMESPACE](/api/rxio-admin/variables/ADMIN_I18N_NAMESPACE.md)           | 外壳文案目录的命名空间。                                                                                            |
| [ADMIN\_THEMES](/api/rxio-admin/variables/ADMIN_THEMES.md)                            | 外壳主题目录：daisyUI 内置主题，以及 `admin.css` 提供的 Material 明暗主题。                                         |
| [adminEnMessages](/api/rxio-admin/variables/adminEnMessages.md)                       | 外壳英文目录；类型保证与中文目录键集合完全一致。                                                                    |
| [adminMessages](/api/rxio-admin/variables/adminMessages.md)                           | 外壳随包发布的文案目录（中文、英文）。应用自带 `I18n` 运行时时需把它加入 `catalogs`。                               |
| [adminZhHansMessages](/api/rxio-admin/variables/adminZhHansMessages.md)               | 外壳默认中文目录，键集合是 [AdminMessageKey](/api/rxio-admin/type-aliases/AdminMessageKey.md) 的唯一来源。          |
| [BREADCRUMB\_STYLES](/api/rxio-admin/variables/BREADCRUMB_STYLES.md)                  | 面包屑风格取值。                                                                                                    |
| [BUILTIN\_PREFERENCE\_ITEMS](/api/rxio-admin/variables/BUILTIN_PREFERENCE_ITEMS.md)   | 内置偏好项，按页签与分组的出现顺序排列。                                                                            |
| [COLOR\_PRESETS](/api/rxio-admin/variables/COLOR_PRESETS.md)                          | 主色预设。                                                                                                          |
| [CONTENT\_COMPACTS](/api/rxio-admin/variables/CONTENT_COMPACTS.md)                    | 内容区宽度约束取值。                                                                                                |
| [DAISYUI\_THEMES](/api/rxio-admin/variables/DAISYUI_THEMES.md)                        | daisyUI 5 内置主题目录；应用通过 [pickThemes](/api/rxio-admin/functions/pickThemes.md) 选出样式里实际启用的那部分。 |
| [DEFAULT\_WATERMARK\_OPTIONS](/api/rxio-admin/variables/DEFAULT_WATERMARK_OPTIONS.md) | 默认水印参数。                                                                                                      |
| [DEFAULT\_WIDGET\_ORDER](/api/rxio-admin/variables/DEFAULT_WIDGET_ORDER.md)           | 顶栏部件的默认顺序。                                                                                                |
| [defaultPreferences](/api/rxio-admin/variables/defaultPreferences.md)                 | 默认偏好。                                                                                                          |
| [EMPTY\_TABS](/api/rxio-admin/variables/EMPTY_TABS.md)                                | 空状态。                                                                                                            |
| [HEX\_COLOR\_PATTERN](/api/rxio-admin/variables/HEX_COLOR_PATTERN.md)                 | 十六进制颜色（可为空）。                                                                                            |
| [LAYOUT\_MODES](/api/rxio-admin/variables/LAYOUT_MODES.md)                            | 布局模式取值。                                                                                                      |
| [LOCALE\_PATTERN](/api/rxio-admin/variables/LOCALE_PATTERN.md)                        | BCP 47 语言标签（可为空）的宽松匹配。                                                                               |
| [LOCK\_PASSWORD\_KEY](/api/rxio-admin/variables/LOCK_PASSWORD_KEY.md)                 | 锁屏密码的默认存储键。                                                                                              |
| [LOCK\_STATE\_KEY](/api/rxio-admin/variables/LOCK_STATE_KEY.md)                       | 锁屏状态的默认存储键。                                                                                              |
| [MAX\_VISIT\_HISTORY](/api/rxio-admin/variables/MAX_VISIT_HISTORY.md)                 | 访问历史上限。                                                                                                      |
| [MENU\_ALIGNS](/api/rxio-admin/variables/MENU_ALIGNS.md)                              | 顶部导航对齐取值。                                                                                                  |
| [NAVIGATION\_STYLES](/api/rxio-admin/variables/NAVIGATION_STYLES.md)                  | 导航菜单风格取值。                                                                                                  |
| [PALETTE\_RECENTS\_KEY](/api/rxio-admin/variables/PALETTE_RECENTS_KEY.md)             | 最近使用的存储键。                                                                                                  |
| [PINNED\_WIDGETS](/api/rxio-admin/variables/PINNED_WIDGETS.md)                        | 不允许被隐藏的部件：隐藏后设置入口只剩快捷键，关闭快捷键将无法再打开设置。                                          |
| [PREFERENCE\_TABS](/api/rxio-admin/variables/PREFERENCE_TABS.md)                      | 抽屉里页签的固定顺序。                                                                                              |
| [PREFERENCES\_STORAGE\_KEY](/api/rxio-admin/variables/PREFERENCES_STORAGE_KEY.md)     | 偏好在存储里的默认键。                                                                                              |
| [PREFERENCES\_VERSION](/api/rxio-admin/variables/PREFERENCES_VERSION.md)              | 全局偏好状态树的版本号，结构不兼容变更时递增。                                                                      |
| [RADII](/api/rxio-admin/variables/RADII.md)                                           | 圆角档位取值。                                                                                                      |
| [SIDEBAR\_WIDTH\_RANGE](/api/rxio-admin/variables/SIDEBAR_WIDTH_RANGE.md)             | 侧栏宽度（px）的可调范围：偏好 `sidebar.width` 的取值约束与拖拽手柄共用同一份。                                     |
| [SYSTEM\_THEME](/api/rxio-admin/variables/SYSTEM_THEME.md)                            | 跟随系统明暗的伪主题名。                                                                                            |
| [TABBAR\_PERSISTS](/api/rxio-admin/variables/TABBAR_PERSISTS.md)                      | 页签持久化取值。                                                                                                    |
| [TABBAR\_STYLES](/api/rxio-admin/variables/TABBAR_STYLES.md)                          | 页签风格取值。                                                                                                      |
| [TABS\_STORAGE\_KEY](/api/rxio-admin/variables/TABS_STORAGE_KEY.md)                   | 页签存储的默认键。                                                                                                  |
| [TIMEZONE\_PATTERN](/api/rxio-admin/variables/TIMEZONE_PATTERN.md)                    | IANA 时区名（可为空）的宽松匹配。                                                                                   |
| [TIMEZONE\_REGIONS](/api/rxio-admin/variables/TIMEZONE_REGIONS.md)                    | 分组的展示顺序。                                                                                                    |
| [TIMEZONE\_ZONES](/api/rxio-admin/variables/TIMEZONE_ZONES.md)                        | 常用时区，按地理分组、组内偏移升序。                                                                                |
| [TRANSITIONS](/api/rxio-admin/variables/TRANSITIONS.md)                               | 页面切换动画取值。                                                                                                  |
| [webCryptoHasher](/api/rxio-admin/variables/webCryptoHasher.md)                       | 基于 Web Crypto 的 PBKDF2-SHA256 哈希。                                                                             |

## Functions

| Function                                                                          | Description                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [activeGroupIds](/api/rxio-admin/functions/activeGroupIds.md)                     | 当前地址所在的分组 id，用于初始展开侧栏。                                                                                                                                                                                                                                             |
| [applyPatch](/api/rxio-admin/functions/applyPatch.md)                             | 深合并补丁：对象递归，数组与叶子整体替换，`undefined` 忽略，`null` 是有效值。                                                                                                                                                                                                         |
| [assertValidExtension](/api/rxio-admin/functions/assertValidExtension.md)         | 校验扩展声明本身，注册时调用，非法立即抛错。                                                                                                                                                                                                                                          |
| [buildBreadcrumb](/api/rxio-admin/functions/buildBreadcrumb.md)                   | 构建面包屑。                                                                                                                                                                                                                                                                          |
| [buildDrawerModel](/api/rxio-admin/functions/buildDrawerModel.md)                 | 由偏好项构建抽屉的页签 / 分组 / 设置行视图模型：文案已翻译、选项已解析、当前值与可操作状态已计算， 三端只需按 `control.kind` 渲染，不再各自判断。                                                                                                                                     |
| [buildTimezoneEntries](/api/rxio-admin/functions/buildTimezoneEntries.md)         | 为每个常用时区计算当前偏移。                                                                                                                                                                                                                                                          |
| [buildWatermarkSvg](/api/rxio-admin/functions/buildWatermarkSvg.md)               | 生成一个平铺单元的 SVG（内嵌旋转文本）。纯函数，不触碰 DOM；文本经 XML 转义。                                                                                                                                                                                                         |
| [builtinCommands](/api/rxio-admin/functions/builtinCommands.md)                   | 外壳内置的命令面板命令。                                                                                                                                                                                                                                                              |
| [cityOf](/api/rxio-admin/functions/cityOf.md)                                     | 城市名：取 IANA 名最后一段，下划线换空格。                                                                                                                                                                                                                                            |
| [closeAll](/api/rxio-admin/functions/closeAll.md)                                 | 关闭全部非固定页签；当前页签被关闭时优先回到第一个固定页签。                                                                                                                                                                                                                          |
| [closeLeft](/api/rxio-admin/functions/closeLeft.md)                               | 关闭指定页签左侧的非固定页签。                                                                                                                                                                                                                                                        |
| [closeOthers](/api/rxio-admin/functions/closeOthers.md)                           | 关闭其余页签（保留固定页签与指定页签）。                                                                                                                                                                                                                                              |
| [closeRight](/api/rxio-admin/functions/closeRight.md)                             | 关闭指定页签右侧的非固定页签。                                                                                                                                                                                                                                                        |
| [closeTab](/api/rxio-admin/functions/closeTab.md)                                 | 关闭页签；固定页签不可关闭。关闭当前页签时挑选最近访问的页签作为下一个，没有历史则取右邻再取左邻。                                                                                                                                                                                    |
| [commandSource](/api/rxio-admin/functions/commandSource.md)                       | 命令来源。                                                                                                                                                                                                                                                                            |
| [computeLayoutVars](/api/rxio-admin/functions/computeLayoutVars.md)               | 布局写入根节点的 CSS 变量，样式表与三端壳共用同一份数值。                                                                                                                                                                                                                             |
| [computeRootAttributes](/api/rxio-admin/functions/computeRootAttributes.md)       | 计算要写入根节点的属性：主题、灰/弱色模式、过渡名、紧凑密度。                                                                                                                                                                                                                         |
| [computeThemeStyle](/api/rxio-admin/functions/computeThemeStyle.md)               | 计算要写入根节点 `style` 的覆盖项（自定义属性或普通 CSS 属性名）。                                                                                                                                                                                                                    |
| [createAdminI18n](/api/rxio-admin/functions/createAdminI18n.md)                   | 创建只带外壳目录的静态运行时，缺省跟随宿主语言；应用没有自己的 `I18n` 时使用。                                                                                                                                                                                                        |
| [createAdminShell](/api/rxio-admin/functions/createAdminShell.md)                 | 创建后台外壳运行时。                                                                                                                                                                                                                                                                  |
| [createBootstrapScript](/api/rxio-admin/functions/createBootstrapScript.md)       | 生成放在 `<head>` 里的内联脚本：在 JS 包加载之前就把已保存的主题、主色、圆角、字号与灰 / 弱色模式 写到 `<html>` 上，避免首屏闪烁。逻辑与外壳 `attach()` 写入的结果一致（有对拍测试守着）。                                                                                            |
| [createMediaQueryStore](/api/rxio-admin/functions/createMediaQueryStore.md)       | 把媒体查询的匹配状态做成响应式存储。                                                                                                                                                                                                                                                  |
| [createMemoryStorage](/api/rxio-admin/functions/createMemoryStorage.md)           | 创建内存存储，用于 SSR、测试或存储不可用时的会话内持久化。                                                                                                                                                                                                                            |
| [createRootBinding](/api/rxio-admin/functions/createRootBinding.md)               | 创建根节点绑定。                                                                                                                                                                                                                                                                      |
| [createSystemDarkStore](/api/rxio-admin/functions/createSystemDarkStore.md)       | 观察系统是否处于深色模式。                                                                                                                                                                                                                                                            |
| [createWebStorage](/api/rxio-admin/functions/createWebStorage.md)                 | 包装浏览器存储。                                                                                                                                                                                                                                                                      |
| [derive](/api/rxio-admin/functions/derive.md)                                     | 由多个存储派生只读存储。                                                                                                                                                                                                                                                              |
| [deriveConstraints](/api/rxio-admin/functions/deriveConstraints.md)               | 由偏好项派生清洗约束，让抽屉输入、导入文件与本地存储共用同一套取值规则。                                                                                                                                                                                                              |
| [deriveLayout](/api/rxio-admin/functions/deriveLayout.md)                         | 由偏好、视口与菜单推导布局。                                                                                                                                                                                                                                                          |
| [detectPlatform](/api/rxio-admin/functions/detectPlatform.md)                     | 判断运行平台。                                                                                                                                                                                                                                                                        |
| [diffPreferences](/api/rxio-admin/functions/diffPreferences.md)                   | 计算相对基线的结构化差异。                                                                                                                                                                                                                                                            |
| [extensionDefaults](/api/rxio-admin/functions/extensionDefaults.md)               | 汇总扩展默认值。                                                                                                                                                                                                                                                                      |
| [extensionToItem](/api/rxio-admin/functions/extensionToItem.md)                   | 把扩展声明转成偏好项，渲染在「拓展」页签。                                                                                                                                                                                                                                            |
| [findActiveRoot](/api/rxio-admin/functions/findActiveRoot.md)                     | 当前地址所属的一级节点。                                                                                                                                                                                                                                                              |
| [findMenuPath](/api/rxio-admin/functions/findMenuPath.md)                         | 找到地址所在的菜单路径（从根到叶）。最长路由前缀优先，同一路由取更深节点；根路径 `/` 只精确匹配。                                                                                                                                                                                     |
| [flattenMenu](/api/rxio-admin/functions/flattenMenu.md)                           | 展开成带路由的节点列表（先序）。                                                                                                                                                                                                                                                      |
| [formatCombo](/api/rxio-admin/functions/formatCombo.md)                           | 把组合键格式化成键帽。                                                                                                                                                                                                                                                                |
| [formatInTimezone](/api/rxio-admin/functions/formatInTimezone.md)                 | 按时区格式化日期。                                                                                                                                                                                                                                                                    |
| [getPath](/api/rxio-admin/functions/getPath.md)                                   | 读取点分路径的值。                                                                                                                                                                                                                                                                    |
| [groupIds](/api/rxio-admin/functions/groupIds.md)                                 | 菜单里的全部分组（有子项的节点）id，含嵌套分组，先序。                                                                                                                                                                                                                                |
| [groupsToOpen](/api/rxio-admin/functions/groupsToOpen.md)                         | 菜单（首次出现或变化后）需要新增展开的分组：此前没见过的分组里，声明了 `expanded` 的，或者位于当前地址路径上的。 已见过的分组不重复展开，因此用户收起过的分组不会被菜单更新重新打开；地址变化时展开当前页所在分组仍用 [activeGroupIds](/api/rxio-admin/functions/activeGroupIds.md)。 |
| [isRecord](/api/rxio-admin/functions/isRecord.md)                                 | 判断是否为普通对象。                                                                                                                                                                                                                                                                  |
| [landingRoute](/api/rxio-admin/functions/landingRoute.md)                         | 节点的落地路由：自身路由，否则第一个后代的路由。                                                                                                                                                                                                                                      |
| [matchesCombo](/api/rxio-admin/functions/matchesCombo.md)                         | 判断键盘事件是否命中组合键；修饰键必须完全一致，多余的修饰键不匹配。                                                                                                                                                                                                                  |
| [matchText](/api/rxio-admin/functions/matchText.md)                               | 模糊匹配：查询按空白拆成多个词，每个词都必须命中；连续子串优于离散子序列，开头与词边界加分。                                                                                                                                                                                          |
| [menuSource](/api/rxio-admin/functions/menuSource.md)                             | 菜单来源：每个带路由的菜单项一条（带路由的节点也照常收录它的后代），副标题是它所在的父级路径。                                                                                                                                                                                        |
| [menuTitleOf](/api/rxio-admin/functions/menuTitleOf.md)                           | 当前地址对应的菜单标题。                                                                                                                                                                                                                                                              |
| [moveVisibleWidget](/api/rxio-admin/functions/moveVisibleWidget.md)               | 在可见部件列表内重排：只移动可见项，隐藏项相对顺序不变并保持在尾部。                                                                                                                                                                                                                  |
| [nextThemeName](/api/rxio-admin/functions/nextThemeName.md)                       | 顶栏主题按钮的下一个状态：system → 浅色 → 深色 → system。                                                                                                                                                                                                                             |
| [offsetOf](/api/rxio-admin/functions/offsetOf.md)                                 | 给定时刻、给定时区相对 UTC 的偏移（含夏令时）。                                                                                                                                                                                                                                       |
| [openTab](/api/rxio-admin/functions/openTab.md)                                   | 打开（或激活）页签：已存在则更新标题并激活，不存在则追加到非固定区末尾；超出上限时淘汰最早的非固定、非当前页签。                                                                                                                                                                      |
| [parseCombo](/api/rxio-admin/functions/parseCombo.md)                             | 解析组合键文本，如 `Mod+K`、`Alt+Shift+L`、`Mod+,`。                                                                                                                                                                                                                                  |
| [pathToPatch](/api/rxio-admin/functions/pathToPatch.md)                           | 把点分路径的值转成补丁对象。                                                                                                                                                                                                                                                          |
| [pickThemes](/api/rxio-admin/functions/pickThemes.md)                             | 从外壳目录里按名字挑选主题；daisyUI 主题需由应用样式启用。                                                                                                                                                                                                                            |
| [rankItems](/api/rxio-admin/functions/rankItems.md)                               | 按查询对候选排序：主文本命中权重高于次要文本与关键词，同分保持原顺序。                                                                                                                                                                                                                |
| [readableContentFor](/api/rxio-admin/functions/readableContentFor.md)             | 按 WCAG 相对亮度为背景色挑选对比度更高的前景色。                                                                                                                                                                                                                                      |
| [recordVisit](/api/rxio-admin/functions/recordVisit.md)                           | 记录一次访问，最近访问的在前，去重并限长。                                                                                                                                                                                                                                            |
| [registerBuiltinShortcuts](/api/rxio-admin/functions/registerBuiltinShortcuts.md) | 注册外壳内置快捷键。锁屏时全部不响应。                                                                                                                                                                                                                                                |
| [reorderTab](/api/rxio-admin/functions/reorderTab.md)                             | 把页签移到目标位置；目标位置被限制在其所属分组（固定 / 非固定）之内。                                                                                                                                                                                                                 |
| [resolveThemeName](/api/rxio-admin/functions/resolveThemeName.md)                 | 把主题偏好解析成具体主题名。                                                                                                                                                                                                                                                          |
| [resolveTimezone](/api/rxio-admin/functions/resolveTimezone.md)                   | 解析时区偏好：空串表示浏览器时区。                                                                                                                                                                                                                                                    |
| [resolveWatermarkContent](/api/rxio-admin/functions/resolveWatermarkContent.md)   | 水印文案：显式内容优先，空白则使用宿主提供的默认文案。                                                                                                                                                                                                                                |
| [retitleTabs](/api/rxio-admin/functions/retitleTabs.md)                           | 按解析函数更新页签标题（语言切换后重新取菜单标题）。                                                                                                                                                                                                                                  |
| [sanitizeExtensions](/api/rxio-admin/functions/sanitizeExtensions.md)             | 清洗开放记录：已注册扩展的非法值回到默认值，未注册的键原样保留， 避免某个应用暂时没注册扩展就抹掉用户已保存的设置。                                                                                                                                                                   |
| [sanitizePreferences](/api/rxio-admin/functions/sanitizePreferences.md)           | 按默认树的形状清洗任意输入：丢弃未知键，类型不符或越界的叶子回到默认值， 数值按约束夹取，部件顺序补全为完整排列。永不抛错。                                                                                                                                                           |
| [splitHighlight](/api/rxio-admin/functions/splitHighlight.md)                     | 按命中区间切分文本，供界面安全渲染高亮（不使用 innerHTML）。                                                                                                                                                                                                                          |
| [systemTimezone](/api/rxio-admin/functions/systemTimezone.md)                     | 浏览器所在时区。                                                                                                                                                                                                                                                                      |
| [tabKeyOf](/api/rxio-admin/functions/tabKeyOf.md)                                 | 把地址规整为页签键：去掉查询串、哈希与末尾斜杠（根路径除外）。                                                                                                                                                                                                                        |
| [themeDisplayName](/api/rxio-admin/functions/themeDisplayName.md)                 | 主题的显示名：浅色 / 深色 / 跟随系统走翻译，其余主题名是专有名词，按连字符分词并将首字母大写。                                                                                                                                                                                        |
| [timeInZone](/api/rxio-admin/functions/timeInZone.md)                             | 给定时区下该时刻的本地时间。                                                                                                                                                                                                                                                          |
| [timezoneOptions](/api/rxio-admin/functions/timezoneOptions.md)                   | 偏好抽屉里「时区」下拉的选项：第一项跟随浏览器，其后是常用时区；当前值不在常用列表（如导入的配置）时补一项。                                                                                                                                                                          |
| [toggleGroup](/api/rxio-admin/functions/toggleGroup.md)                           | 切换分组展开状态；手风琴模式下同级只保留一个展开。                                                                                                                                                                                                                                    |
| [togglePin](/api/rxio-admin/functions/togglePin.md)                               | 切换固定状态，固定页签集中排在最前并保持各自相对顺序。                                                                                                                                                                                                                                |
| [toggleWidgetHidden](/api/rxio-admin/functions/toggleWidgetHidden.md)             | 切换部件的显隐；设置入口不可隐藏。                                                                                                                                                                                                                                                    |
| [translateAdmin](/api/rxio-admin/functions/translateAdmin.md)                     | 翻译外壳文案。                                                                                                                                                                                                                                                                        |
| [validateExtensionValue](/api/rxio-admin/functions/validateExtensionValue.md)     | 校验扩展取值是否符合其声明。                                                                                                                                                                                                                                                          |
| [visibleWidgets](/api/rxio-admin/functions/visibleWidgets.md)                     | 顶栏上可见的部件，按用户排定的顺序。                                                                                                                                                                                                                                                  |
| [watermarkBackground](/api/rxio-admin/functions/watermarkBackground.md)           | 生成可直接用作 `background-image` 的 CSS `url(...)`。                                                                                                                                                                                                                                 |
