# rxio-admin-react

`@aiao/rxio-admin` 的 React 绑定：`AdminLayout`（侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚）、偏好抽屉、命令面板、锁屏与水印。外壳由应用用 `createAdminShell` 创建，组件只负责渲染。

## 样式

需要应用自己启用 Tailwind 与 daisyUI。在样式入口引入本包的 Tailwind 源注册和外壳样式契约（后者来自核心包）：

```css
@import 'tailwindcss';
@import '@aiao/rxio-admin-react/tailwind.css';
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

```tsx
import { createAdminShell } from '@aiao/rxio-admin';
import { AdminLayout, AdminShellProvider } from '@aiao/rxio-admin-react';
import { Database } from 'lucide-react';
import type { ReactNode } from 'react';
import { Outlet, useLocation, useNavigation } from 'react-router-dom';

const shell = createAdminShell<ReactNode>({
  brand: { title: '工作台' },
  navigate: url => void router.navigate(url)
});
shell.attach(); // 首次渲染之前绑定浏览器：主题、布局变量第一帧就位

function Layout() {
  const location = useLocation();
  const navigation = useNavigation();
  return (
    <AdminLayout
      menu={menu}
      url={`${location.pathname}${location.search}`}
      navigating={navigation.state !== 'idle'}
      brandIcon={<Database size={16} />}
    >
      <Outlet />
    </AdminLayout>
  );
}

export const App = () => (
  <AdminShellProvider shell={shell}>
    <Layout />
  </AdminShellProvider>
);
```

`AdminShellProvider` 在挂载期间绑定浏览器（快捷键、主题、布局变量、标题），`attach` 幂等。`AdminLayout` 的属性：

| 属性              | 说明                                             |
| ----------------- | ------------------------------------------------ |
| `menu`            | `MenuNode<ReactNode>[]` 导航菜单                 |
| `url`             | 当前地址（路径 + 查询串），变化时同步页签 / 标题 |
| `children`        | 路由出口；顶栏与页签右键的「刷新」会重新挂载它   |
| `navigating`      | 导航进行中，驱动顶部进度条与加载遮罩             |
| `brandIcon`       | 没有 Logo 图片时的品牌图标                       |
| `renderMenuExtra` | 菜单项右侧附加内容（徽标、计数）                 |
| `headerStart/End` | 顶栏部件区之前 / 之后的扩展内容                  |

## Hooks

- `useAdminShell()`：读取最近的外壳，缺少 Provider 时抛错。
- `useAdminStore(store)`：订阅外壳暴露的任一可读存储（`shell.preferences`、`shell.layout`、`shell.tabs`……），值变化时重新渲染。
- `useAdminText()`：翻译外壳文案的函数，语言或目录变化时重新渲染。

```tsx
const { extension } = useAdminStore(shell.preferences);
const pageSize = extension['searchPageSize'] as number;
```

## 其他导出

`Sidebar` / `Brand`、`Header` / `HeaderMenu` / `Breadcrumb`、`Tabbar`、`HeaderWidgets`、`PreferencesDrawer`、`CommandPalette`、`LockScreen`、`Watermark`、`Footer`、`MenuTree` 都可单独使用，用来搭建自定义外壳；`AdminLayout` 是它们的默认组合。命令面板、偏好抽屉与锁屏使用原生 `<dialog>`，焦点陷阱、Esc 与背景惰性由浏览器负责。

## Interfaces

| Interface                                                                              | Description                                                                          |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [AdminLayoutProps](/api/rxio-admin-react/interfaces/AdminLayoutProps.md)               | [AdminLayout](/api/rxio-admin-react/functions/AdminLayout.md) 的属性。               |
| [AdminShellProviderProps](/api/rxio-admin-react/interfaces/AdminShellProviderProps.md) | [AdminShellProvider](/api/rxio-admin-react/functions/AdminShellProvider.md) 的属性。 |
| [BrandProps](/api/rxio-admin-react/interfaces/BrandProps.md)                           | [Brand](/api/rxio-admin-react/functions/Brand.md) 的属性。                           |
| [HeaderProps](/api/rxio-admin-react/interfaces/HeaderProps.md)                         | [Header](/api/rxio-admin-react/functions/Header.md) 的属性。                         |
| [MenuTreeProps](/api/rxio-admin-react/interfaces/MenuTreeProps.md)                     | [MenuTree](/api/rxio-admin-react/functions/MenuTree.md) 的属性。                     |
| [SidebarProps](/api/rxio-admin-react/interfaces/SidebarProps.md)                       | [Sidebar](/api/rxio-admin-react/functions/Sidebar.md) 的属性。                       |

## Type Aliases

| Type Alias                                                               | Description                          |
| ------------------------------------------------------------------------ | ------------------------------------ |
| [RenderMenuExtra](/api/rxio-admin-react/type-aliases/RenderMenuExtra.md) | 菜单项右侧的附加内容（徽标、计数）。 |

## Functions

| Function                                                                      | Description                                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AdminLayout](/api/rxio-admin-react/functions/AdminLayout.md)                 | 后台外壳布局：侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚，外加偏好抽屉、命令面板、锁屏与水印。 布局模式、尺寸、显隐全部由外壳偏好驱动；路由库无关，应用只需传入当前地址并在 `navigate` 回调里跳转。 |
| [AdminShellProvider](/api/rxio-admin-react/functions/AdminShellProvider.md)   | 为子树提供外壳，并在挂载期间把外壳绑定到浏览器（快捷键、主题、布局变量、标题）。 为避免首屏闪烁，建议在首次渲染之前就调用 `shell.attach()`；`attach` 幂等。                                   |
| [Brand](/api/rxio-admin-react/functions/Brand.md)                             | 品牌区：Logo 图片、图标与应用名，点击回首页。                                                                                                                                                 |
| [Breadcrumb](/api/rxio-admin-react/functions/Breadcrumb.md)                   | 面包屑：当前页在菜单中的路径。                                                                                                                                                                |
| [CommandPalette](/api/rxio-admin-react/functions/CommandPalette.md)           | 命令面板：聚合菜单、命令与应用注册的来源（如全文搜索），键盘上下选择、回车执行。 以原生模态 `<dialog>` 呈现；输入框是 combobox，结果是 listbox。                                              |
| [Footer](/api/rxio-admin-react/functions/Footer.md)                           | 页脚：版权信息与备案号。                                                                                                                                                                      |
| [Header](/api/rxio-admin-react/functions/Header.md)                           | 顶栏：菜单开关、品牌（顶栏布局时）、水平菜单、面包屑与部件。                                                                                                                                  |
| [HeaderMenu](/api/rxio-admin-react/functions/HeaderMenu.md)                   | 顶部导航的水平菜单：分组悬停展开子项。                                                                                                                                                        |
| [HeaderWidgets](/api/rxio-admin-react/functions/HeaderWidgets.md)             | 顶栏部件区：按偏好的顺序与显隐渲染。                                                                                                                                                          |
| [interceptNavigation](/api/rxio-admin-react/functions/interceptNavigation.md) | 普通左键点击由外壳接管为 SPA 导航；带修饰键、中键仍交给浏览器（新标签打开）。                                                                                                                 |
| [LockScreen](/api/rxio-admin-react/functions/LockScreen.md)                   | 锁屏：模态 `<dialog>` 遮住界面，Esc 不能关闭；未设置密码时先要求设置，忘记密码可重置（数据不受影响）。                                                                                        |
| [MenuTree](/api/rxio-admin-react/functions/MenuTree.md)                       | 侧栏菜单树：分组可折叠（手风琴由偏好控制），当前页高亮，折叠为图标轨时压平。                                                                                                                  |
| [PreferencesDrawer](/api/rxio-admin-react/functions/PreferencesDrawer.md)     | 偏好抽屉：由 schema 驱动的五个页签，页脚提供重置 / 复制 / 导入配置。 以原生模态 `<dialog>` 呈现，焦点陷阱、Esc 与背景惰性由浏览器负责。                                                       |
| [Sidebar](/api/rxio-admin-react/functions/Sidebar.md)                         | 侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。                                                                                                                      |
| [Tabbar](/api/rxio-admin-react/functions/Tabbar.md)                           | 页签栏：多页签、固定、拖拽 / 键盘排序、右键菜单、中键关闭、滚轮横向滚动。                                                                                                                     |
| [useAdminShell](/api/rxio-admin-react/functions/useAdminShell.md)             | 读取最近的外壳。                                                                                                                                                                              |
| [useAdminStore](/api/rxio-admin-react/functions/useAdminStore.md)             | 订阅一个外壳存储，返回当前快照；值变化时重新渲染。                                                                                                                                            |
| [useAdminText](/api/rxio-admin-react/functions/useAdminText.md)               | 翻译函数，语言或目录变化时重新渲染。                                                                                                                                                          |
| [Watermark](/api/rxio-admin-react/functions/Watermark.md)                     | 水印：平铺的旋转文字覆盖层，不拦截任何交互。                                                                                                                                                  |
