# rxio-admin-angular

`@aiao/rxio-admin` 的 Angular 绑定：`rxio-admin-layout`（侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚）、偏好抽屉、命令面板、锁屏与水印。全部是独立组件，`OnPush` + signals，零 zone 依赖；DOM 结构、类名与 `data-testid` 与 React / Vue 绑定一致。

## 样式

需要应用自己启用 Tailwind 与 daisyUI。在样式入口引入本包的 Tailwind 源注册和外壳样式契约（后者来自核心包）：

```css
@import 'tailwindcss';
@import '@aiao/rxio-admin-angular/tailwind.css';
@import '@aiao/rxio-admin/admin.css';

@plugin 'daisyui' {
  themes:
    light --default,
    dark --prefersdark,
    dracula;
}
```

`createAdminShell({ themes })` 里的主题必须与这里启用的 daisyUI 主题一致。

## 接入

创建外壳时图标类型用 `AdminIcon`（`@lucide/angular` 的图标输入），并把 `provideAdminShell(shell)` 放进应用的 providers。它在环境初始化时（早于任何组件渲染）绑定浏览器，主题、布局变量第一帧就位，注入器销毁时解除：

```ts
import { createAdminShell } from '@aiao/rxio-admin';
import { provideAdminShell, type AdminIcon } from '@aiao/rxio-admin-angular';

export const shell = createAdminShell<AdminIcon>({
  brand: { title: '工作台' },
  navigate: url => void router.navigateByUrl(url)
});

bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideAdminShell(shell)] });
```

```ts
@Component({
  selector: 'app-root',
  imports: [AdminLayoutComponent, AdminPageDirective, LucideDynamicIcon, RouterOutlet],
  template: `
    <rxio-admin-layout [menu]="menu" [menuExtra]="extra" [navigating]="navigating()" [url]="url()">
      <svg [lucideIcon]="Database" [size]="16" brandIcon></svg>
      <router-outlet *rxdbAdminPage />
    </rxio-admin-layout>
    <ng-template #extra let-node><span class="badge badge-ghost badge-xs">0</span></ng-template>
  `
})
export class App {
  readonly menu = MENU; // 稳定引用：每次变更检测都新建数组会反复触发外壳更新
  readonly Database = LucideDatabase;
  readonly url = signal('/');
  readonly navigating = signal(false);
}
```

## `rxio-admin-layout`

| 输入 / 投影                   | 说明                                                      |
| ----------------------------- | --------------------------------------------------------- |
| `menu`                        | `MenuNode<AdminIcon>[]` 导航菜单，须是稳定引用            |
| `url`                         | 当前地址（路径 + 查询串），变化时同步页签 / 标题          |
| `navigating`                  | 导航进行中，驱动顶部进度条与加载遮罩                      |
| `menuExtra`                   | 菜单项右侧附加内容的 `TemplateRef`，`let-node` 是菜单节点 |
| 默认投影                      | 页面内容；见下文「刷新」                                  |
| `[brandIcon]`                 | 没有 Logo 图片时的品牌图标                                |
| `[headerStart]`/`[headerEnd]` | 顶栏部件区之前 / 之后的扩展内容                           |

**刷新 = 重挂载。** 顶栏与页签右键的「刷新」要重新创建页面内容，但 Angular 的 `<ng-content>` 投影内容归父视图所有，布局无法重建它。把页面内容放进 `*rxdbAdminPage`（如上例的 `<router-outlet *rxdbAdminPage />`）后，布局以模板方式实例化它，刷新时旧实例销毁、新实例创建。直接投影内容（不用该指令）时，刷新只重建 `.admin-page` 容器，投影内容本身不会被重建。

「跳到主要内容」链接会聚焦内容区而不是跟随 `href="#layout-content"`：Angular 应用的 `<base href>` 会把纯锚点解析成「根路径 + 锚点」，造成整页跳转。

## 注入函数

须在注入上下文（构造函数或字段初始化器）中调用：

- `injectAdminShell()`：读取最近的外壳，缺少 `provideAdminShell` 时抛错。
- `injectAdminStore(store)`：把外壳暴露的任一可读存储桥接为 `Signal`（`shell.preferences`、`shell.layout`、`shell.tabs`……），随注入上下文销毁而退订。
- `injectAdminText()`：翻译外壳文案的函数；在模板、`computed` 或 `effect` 里调用时建立对文案修订号的 signal 依赖，语言切换后 `OnPush` 组件也会重新渲染。

```ts
readonly prefs = injectAdminStore(shell.preferences);
readonly pageSize = computed(() => this.prefs().extension['searchPageSize'] as number);
```

`shell.attach()` 幂等但不计数：同一个外壳在多个注入器里 `provideAdminShell`，任一注入器销毁都会解除全部绑定。

## 其他导出

`AdminSidebarComponent` / `AdminBrandComponent`、`AdminHeaderComponent` / `AdminHeaderMenuComponent` / `AdminBreadcrumbComponent`、`AdminTabbarComponent`、`AdminHeaderWidgetsComponent`、`AdminPreferencesDrawerComponent`、`AdminCommandPaletteComponent`、`AdminLockScreenComponent`、`AdminWatermarkComponent`、`AdminFooterComponent`、`AdminMenuTreeComponent` 都可单独使用，用来搭建自定义外壳；`AdminLayoutComponent` 是它们的默认组合。命令面板、偏好抽屉与锁屏使用原生 `<dialog>`，焦点陷阱、Esc 与背景惰性由浏览器负责。

RxDB Admin Angular - 后台外壳的 Angular 绑定
布局（侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚）、偏好抽屉、命令面板、锁屏与水印，
全部由 `@aiao/rxio-admin` 的外壳运行时驱动；与 React / Vue 绑定同功能同 DOM 契约（共享 `admin.css`）。

## Classes

| Class                                                                                                 | Description                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AdminBrandComponent](/api/rxio-admin-angular/classes/AdminBrandComponent.md)                         | 品牌区：Logo 图片、图标与应用名，点击回首页。偏好关闭 Logo 时不渲染。 没有 Logo 图片时显示 `icon` 模板（`AdminLayoutComponent` 把 `[brandIcon]` 插槽转交到这里）。                            |
| [AdminBreadcrumbComponent](/api/rxio-admin-angular/classes/AdminBreadcrumbComponent.md)               | 面包屑：当前页在菜单中的路径。偏好关闭、只有一级且要求隐藏、或没有匹配时不渲染。                                                                                                              |
| [AdminCommandPaletteComponent](/api/rxio-admin-angular/classes/AdminCommandPaletteComponent.md)       | 命令面板：聚合菜单、命令与应用注册的来源（如全文搜索），键盘上下选择、回车执行。 以原生模态 `<dialog>` 呈现；输入框是 combobox，结果是 listbox。                                              |
| [AdminFooterComponent](/api/rxio-admin-angular/classes/AdminFooterComponent.md)                       | 页脚：版权信息与备案号。布局不显示页脚时不渲染。                                                                                                                                              |
| [AdminHeaderComponent](/api/rxio-admin-angular/classes/AdminHeaderComponent.md)                       | 顶栏：菜单开关、品牌（顶栏布局时）、水平菜单、面包屑与部件。内容最大化时不渲染。                                                                                                              |
| [AdminHeaderMenuComponent](/api/rxio-admin-angular/classes/AdminHeaderMenuComponent.md)               | 顶部导航的水平菜单：分组悬停展开子项，当前页高亮。                                                                                                                                            |
| [AdminHeaderWidgetsComponent](/api/rxio-admin-angular/classes/AdminHeaderWidgetsComponent.md)         | 顶栏部件区：按偏好的顺序与显隐渲染搜索、主题、语言、时区、全屏、刷新、锁屏与设置入口。                                                                                                        |
| [AdminLayoutComponent](/api/rxio-admin-angular/classes/AdminLayoutComponent.md)                       | 后台外壳布局：侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚，外加偏好抽屉、命令面板、锁屏与水印。 布局模式、尺寸、显隐全部由外壳偏好驱动；路由库无关，应用只需传入当前地址并在 `navigate` 回调里跳转。 |
| [AdminLockScreenComponent](/api/rxio-admin-angular/classes/AdminLockScreenComponent.md)               | 锁屏：模态 `<dialog>` 遮住界面，Esc 不能关闭；未设置密码时先要求设置，忘记密码可重置（数据不受影响）。 未锁定时 `<dialog>` 保持关闭。                                                         |
| [AdminMenuTreeComponent](/api/rxio-admin-angular/classes/AdminMenuTreeComponent.md)                   | 侧栏菜单树：分组可折叠（手风琴由偏好控制），当前页高亮，折叠为图标轨时压平。                                                                                                                  |
| [AdminPageDirective](/api/rxio-admin-angular/classes/AdminPageDirective.md)                           | 标记 `AdminLayoutComponent` 的页面内容，让「刷新」能重新创建它。                                                                                                                              |
| [AdminPreferencesDrawerComponent](/api/rxio-admin-angular/classes/AdminPreferencesDrawerComponent.md) | 偏好抽屉：由 schema 驱动的五个页签，页脚提供重置 / 复制 / 导入配置。 以原生模态 `<dialog>` 呈现，焦点陷阱、Esc 与背景惰性由浏览器负责。                                                       |
| [AdminSidebarComponent](/api/rxio-admin-angular/classes/AdminSidebarComponent.md)                     | 侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。布局不需要侧栏时不渲染。                                                                                              |
| [AdminTabbarComponent](/api/rxio-admin-angular/classes/AdminTabbarComponent.md)                       | 页签栏：多页签、固定、拖拽 / 键盘排序、右键菜单、中键关闭、滚轮横向滚动。偏好关闭或还没有页签时不渲染。                                                                                       |
| [AdminWatermarkComponent](/api/rxio-admin-angular/classes/AdminWatermarkComponent.md)                 | 水印：平铺的旋转文字覆盖层，不拦截任何交互。偏好关闭或文案为空时不渲染。                                                                                                                      |

## Interfaces

| Interface                                                                  | Description                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------- |
| [MenuExtraContext](/api/rxio-admin-angular/interfaces/MenuExtraContext.md) | 菜单项附加内容模板的上下文：`let-node` 即当前菜单节点。 |

## Type Aliases

| Type Alias                                                                     | Description                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AdminIcon](/api/rxio-admin-angular/type-aliases/AdminIcon.md)                 | 菜单、面包屑与命令面板条目使用的图标类型：`@lucide/angular` 的图标输入（图标类、图标数据或图标名）。 创建外壳时以它作为泛型参数：`createAdminShell<AdminIcon>({ ... })`。 |
| [MenuExtraTemplate](/api/rxio-admin-angular/type-aliases/MenuExtraTemplate.md) | 菜单项右侧的附加内容模板（徽标、计数）。                                                                                                                                  |

## Variables

| Variable                                                         | Description              |
| ---------------------------------------------------------------- | ------------------------ |
| [ADMIN\_SHELL](/api/rxio-admin-angular/variables/ADMIN_SHELL.md) | 当前注入器中的后台外壳。 |

## Functions

| Function                                                                        | Description                                                                                                                                                              |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [injectAdminShell](/api/rxio-admin-angular/functions/injectAdminShell.md)       | 读取最近的外壳，须在注入上下文中调用。                                                                                                                                   |
| [injectAdminStore](/api/rxio-admin-angular/functions/injectAdminStore.md)       | 把外壳的可读存储桥接为 signal：值变化时依赖它的模板 / `computed` 重新计算；随当前注入上下文销毁而退订。 须在注入上下文（构造函数或字段初始化器）中调用。                 |
| [injectAdminText](/api/rxio-admin-angular/functions/injectAdminText.md)         | 翻译函数。在模板、`computed` 或 `effect` 里调用时会建立对 `shell.text` 的信号依赖， 因此语言或目录变化后，OnPush + zoneless 的组件也会重新渲染。须在注入上下文中调用。   |
| [interceptNavigation](/api/rxio-admin-angular/functions/interceptNavigation.md) | 普通左键点击由外壳接管为 SPA 导航；带修饰键、中键仍交给浏览器（新标签打开）。                                                                                            |
| [provideAdminShell](/api/rxio-admin-angular/functions/provideAdminShell.md)     | 提供外壳，并在环境初始化时把外壳绑定到浏览器（快捷键、主题、布局变量、标题），注入器销毁时解除。 环境初始化早于任何组件的首次渲染，因此不会出现主题闪烁；`attach` 幂等。 |
