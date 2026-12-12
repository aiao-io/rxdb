# AdminPreferences

Defined in: [rx-admin/src/preferences/types.ts:41](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L41)

后台外壳的全局偏好树。

## Remarks

持久化只保存相对默认值的差异，因此后续版本调整默认值时未改动过的用户会跟随新默认。

## Properties

### app \{#app\}

```ts
app: object;
```

Defined in: [rx-admin/src/preferences/types.ts:43](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L43)

应用级行为。

#### colorGrayMode

```ts
colorGrayMode: boolean;
```

灰色模式。

#### colorWeakMode

```ts
colorWeakMode: boolean;
```

色弱模式。

#### compact

```ts
compact: boolean;
```

紧凑密度：收紧控件尺寸。

#### dynamicTitle

```ts
dynamicTitle: boolean;
```

标题随当前页面变化。

#### layout

```ts
layout: LayoutMode;
```

布局模式。

#### locale

```ts
locale: string;
```

界面语言，空串表示跟随运行时当前语言。

#### timezone

```ts
timezone: string;
```

IANA 时区，空串表示浏览器时区。

#### watermark

```ts
watermark: boolean;
```

显示水印。

#### watermarkContent

```ts
watermarkContent: string;
```

水印文案，空串使用宿主提供的默认文案。

---

### breadcrumb \{#breadcrumb\}

```ts
breadcrumb: object;
```

Defined in: [rx-admin/src/preferences/types.ts:119](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L119)

面包屑。

#### enable

```ts
enable: boolean;
```

是否显示。

#### hideOnlyOne

```ts
hideOnlyOne: boolean;
```

只有一级时隐藏。

#### showHome

```ts
showHome: boolean;
```

首项显示首页。

#### showIcon

```ts
showIcon: boolean;
```

显示图标。

#### styleType

```ts
styleType: BreadcrumbStyle;
```

风格。

---

### content \{#content\}

```ts
content: object;
```

Defined in: [rx-admin/src/preferences/types.ts:64](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L64)

内容区。

#### compact

```ts
compact: ContentCompact;
```

宽度约束。

#### compactWidth

```ts
compactWidth: number;
```

`wide` 时的最大宽度（px）。

#### padding

```ts
padding: object;
```

四向内边距（px）。

##### padding.bottom

```ts
bottom: number;
```

##### padding.left

```ts
left: number;
```

##### padding.right

```ts
right: number;
```

##### padding.top

```ts
top: number;
```

---

### copyright \{#copyright\}

```ts
copyright: object;
```

Defined in: [rx-admin/src/preferences/types.ts:164](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L164)

版权信息。

#### companyName

```ts
companyName: string;
```

公司名。

#### companySiteLink

```ts
companySiteLink: string;
```

公司网站。

#### date

```ts
date: string;
```

年份。

#### enable

```ts
enable: boolean;
```

是否显示。

#### icp

```ts
icp: string;
```

备案号。

#### icpLink

```ts
icpLink: string;
```

备案链接。

---

### extension \{#extension\}

```ts
extension: Record<string, unknown>;
```

Defined in: [rx-admin/src/preferences/types.ts:220](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L220)

应用注册的扩展偏好，键为扩展 key。

---

### footer \{#footer\}

```ts
footer: object;
```

Defined in: [rx-admin/src/preferences/types.ts:155](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L155)

页脚。

#### enable

```ts
enable: boolean;
```

是否显示。

#### fixed

```ts
fixed: boolean;
```

固定在视口底部。

#### height

```ts
height: number;
```

高度（px）。

---

### header \{#header\}

```ts
header: object;
```

Defined in: [rx-admin/src/preferences/types.ts:112](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L112)

顶栏。

#### height

```ts
height: number;
```

顶栏高度（px）。

#### menuAlign

```ts
menuAlign: MenuAlign;
```

顶部导航菜单对齐。

---

### logo \{#logo\}

```ts
logo: object;
```

Defined in: [rx-admin/src/preferences/types.ts:179](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L179)

Logo。

#### enable

```ts
enable: boolean;
```

是否显示。

#### showText

```ts
showText: boolean;
```

同时显示应用名。

#### source

```ts
source: string;
```

图片地址，空串只显示文字。

---

### navigation \{#navigation\}

```ts
navigation: object;
```

Defined in: [rx-admin/src/preferences/types.ts:105](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L105)

导航菜单。

#### accordion

```ts
accordion: boolean;
```

手风琴：同级只展开一个分组。

#### styleType

```ts
styleType: NavigationStyle;
```

菜单风格。

---

### palette \{#palette\}

```ts
palette: object;
```

Defined in: [rx-admin/src/preferences/types.ts:199](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L199)

命令面板。

#### maxResults

```ts
maxResults: number;
```

每组最多结果数。

#### recents

```ts
recents: number;
```

空查询时显示的最近使用条数，0 关闭。

---

### shortcuts \{#shortcuts\}

```ts
shortcuts: object;
```

Defined in: [rx-admin/src/preferences/types.ts:206](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L206)

快捷键。

#### disabled

```ts
disabled: string[];
```

被用户关闭的快捷键 id。

#### enable

```ts
enable: boolean;
```

总开关。

---

### sidebar \{#sidebar\}

```ts
sidebar: object;
```

Defined in: [rx-admin/src/preferences/types.ts:88](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L88)

侧栏。

#### collapsed

```ts
collapsed: boolean;
```

折叠为图标轨。

#### collapsedShowTitle

```ts
collapsedShowTitle: boolean;
```

折叠时仍显示菜单标题。

#### collapseWidth

```ts
collapseWidth: number;
```

折叠宽度（px）。

#### draggable

```ts
draggable: boolean;
```

允许拖拽调整宽度。

#### enable

```ts
enable: boolean;
```

是否渲染侧栏。

#### expandOnHover

```ts
expandOnHover: boolean;
```

折叠时悬停临时展开。

#### width

```ts
width: number;
```

展开宽度（px）。

---

### tabbar \{#tabbar\}

```ts
tabbar: object;
```

Defined in: [rx-admin/src/preferences/types.ts:132](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L132)

页签栏。

#### draggable

```ts
draggable: boolean;
```

允许拖拽排序。

#### enable

```ts
enable: boolean;
```

是否显示。

#### maxCount

```ts
maxCount: number;
```

最多页签数，0 不限制。

#### middleClickToClose

```ts
middleClickToClose: boolean;
```

中键关闭页签。

#### persist

```ts
persist: TabbarPersist;
```

持久化位置。

#### showIcon

```ts
showIcon: boolean;
```

显示图标。

#### showMaximize

```ts
showMaximize: boolean;
```

右键菜单提供「内容最大化」。

#### styleType

```ts
styleType: TabbarStyle;
```

风格。

#### visitHistory

```ts
visitHistory: boolean;
```

记录访问历史。

#### wheelable

```ts
wheelable: boolean;
```

滚轮横向滚动页签。

---

### theme \{#theme\}

```ts
theme: object;
```

Defined in: [rx-admin/src/preferences/types.ts:73](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L73)

主题装饰层。

#### colorPrimary

```ts
colorPrimary: string;
```

主色（`#rrggbb`），空串跟随主题自带。

#### fontSize

```ts
fontSize: number | null;
```

基础字号（px），`null` 跟随主题自带。

#### name

```ts
name: string;
```

主题名；`system` 跟随系统明暗。

#### radius

```ts
radius: Radius | null;
```

圆角档位，`null` 跟随主题自带。

#### semiDarkHeader

```ts
semiDarkHeader: boolean;
```

半深色顶栏。

#### semiDarkSidebar

```ts
semiDarkSidebar: boolean;
```

半深色侧栏。

---

### transition \{#transition\}

```ts
transition: object;
```

Defined in: [rx-admin/src/preferences/types.ts:188](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L188)

页面切换。

#### enable

```ts
enable: boolean;
```

启用切换动画。

#### loading

```ts
loading: boolean;
```

导航中的遮罩加载态。

#### name

```ts
name: TransitionName;
```

动画名。

#### progress

```ts
progress: boolean;
```

顶部进度条。

---

### widget \{#widget\}

```ts
widget: object;
```

Defined in: [rx-admin/src/preferences/types.ts:213](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/preferences/types.ts#L213)

顶栏部件。

#### hidden

```ts
hidden: WidgetKey[];
```

被隐藏的部件；`preferences` 不可隐藏。

#### order

```ts
order: WidgetKey[];
```

部件顺序，始终是 [WidgetKey](/api/rx-admin/type-aliases/WidgetKey.md) 的一个排列。
