# AdminLayoutComponent

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:73](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L73)

后台外壳布局：侧栏 / 顶栏 / 页签栏 / 内容区 / 页脚，外加偏好抽屉、命令面板、锁屏与水印。
布局模式、尺寸、显隐全部由外壳偏好驱动；路由库无关，应用只需传入当前地址并在 `navigate` 回调里跳转。

## Remarks

内容投影：默认 `<ng-content>` 是页面内容（路由出口）；具名插槽 `[brandIcon]`（没有 Logo 图片时的品牌图标）、
`[headerStart]` / `[headerEnd]`（顶栏部件区前 / 后的扩展内容）。菜单项右侧附加内容用 `menuExtra` 模板输入，
模板上下文是菜单节点（`let-node`）。

**刷新 = 重挂载**：React 以 `key={refreshKey}` 重建内容区；Angular 无法重建 `<ng-content>` 投影的内容，
所以把页面内容放进 `*rxdbAdminPage`（[AdminPageDirective](/api/rx-admin-angular/classes/AdminPageDirective.md)）后，`shell.ui.refresh()` 会销毁并重建该模板实例。
直接投影内容（不用该指令）时，刷新只重建 `.admin-page` 容器，**投影内容本身不会被重建**。

## Example

```html
<rx-admin-layout [menu]="menu" [navigating]="navigating()" [url]="url()">
  <svg [lucideIcon]="Database" brandIcon></svg>
  <router-outlet *rxdbAdminPage />
</rx-admin-layout>
```

## Constructors

### Constructor

```ts
new AdminLayoutComponent(): AdminLayoutComponent;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:107](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L107)

#### Returns

`AdminLayoutComponent`

## Properties

### layout \{#layout\}

```ts
protected readonly layout: Signal<LayoutState>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:81](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L81)

---

### menu \{#menu\}

```ts
readonly menu: InputSignal<readonly MenuNode<LucideIconInput>[]>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:96](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L96)

导航菜单。须是稳定引用（`computed` / 字段），每次变更检测都新建数组会反复触发外壳更新。

---

### menuExtra \{#menuextra\}

```ts
readonly menuExtra: InputSignal<MenuExtraTemplate | undefined>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:105](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L105)

菜单项右侧附加内容的模板，上下文是菜单节点。

---

### mobile \{#mobile\}

```ts
protected readonly mobile: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:84](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L84)

---

### navigating \{#navigating\}

```ts
readonly navigating: InputSignal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:102](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L102)

导航进行中（懒加载路由、loader），驱动顶部进度条与加载遮罩。

---

### pageTemplate \{#pagetemplate\}

```ts
protected readonly pageTemplate: Signal<AdminPageDirective | undefined>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:93](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L93)

---

### pageTitle \{#pagetitle\}

```ts
protected readonly pageTitle: Signal<string>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:87](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L87)

品牌名可能按宿主目录翻译（`brand.titleKey`），读文案修订号使语言切换后重新计算。

---

### prefs \{#prefs\}

```ts
protected readonly prefs: Signal<AdminPreferences>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:83](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L83)

---

### refreshKey \{#refreshkey\}

```ts
protected readonly refreshKey: Signal<number>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:92](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L92)

刷新计数：变化时重建页面容器与 `*rxdbAdminPage` 模板实例。

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:80](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L80)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`

---

### textRevision \{#textrevision\}

```ts
protected readonly textRevision: Signal<number>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:85](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L85)

---

### ui \{#ui\}

```ts
protected readonly ui: Signal<ShellUiState>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:82](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L82)

---

### url \{#url\}

```ts
readonly url: InputSignal<string>;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:99](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L99)

当前路由地址（路径 + 查询串），路由变化时外壳据此同步页签、标题与面包屑。

## Methods

### skipToContent() \{#skiptocontent\}

```ts
protected skipToContent(event): void;
```

Defined in: [rx-admin-angular/src/layout/admin-layout.component.ts:125](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/admin-layout.component.ts#L125)

跳到主要内容：聚焦内容区而不是跟随 `href="#layout-content"` 导航——
Angular 应用的 `<base href>` 会把纯锚点链接解析成「根路径 + 锚点」，造成整页跳转。

#### Parameters

| Parameter | Type    | Description |
| --------- | ------- | ----------- |
| `event`   | `Event` | 点击事件。  |

#### Returns

`void`
