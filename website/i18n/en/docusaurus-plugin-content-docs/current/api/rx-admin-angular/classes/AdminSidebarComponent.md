# AdminSidebarComponent

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:19](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L19)

侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。布局不需要侧栏时不渲染。

## Constructors

### Constructor

```ts
new AdminSidebarComponent(): AdminSidebarComponent;
```

#### Returns

`AdminSidebarComponent`

## Properties

### brandIcon \{#brandicon\}

```ts
readonly brandIcon: InputSignal<TemplateRef<unknown> | undefined>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:40](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L40)

品牌图标模板（没有 Logo 图片时显示）。

---

### collapsed \{#collapsed\}

```ts
protected readonly collapsed: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:27](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L27)

---

### hoverExpanded \{#hoverexpanded\}

```ts
protected readonly hoverExpanded: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:28](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L28)

---

### isDark \{#isdark\}

```ts
protected readonly isDark: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:25](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L25)

---

### layout \{#layout\}

```ts
protected readonly layout: Signal<LayoutState>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:22](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L22)

---

### menu \{#menu\}

```ts
readonly menu: InputSignal<readonly MenuNode<LucideIconInput>[]>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:37](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L37)

菜单树。

---

### menuExtra \{#menuextra\}

```ts
readonly menuExtra: InputSignal<MenuExtraTemplate | undefined>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:43](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L43)

菜单项右侧附加内容的模板。

---

### mobile \{#mobile\}

```ts
protected readonly mobile: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:26](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L26)

---

### PanelLeftClose \{#panelleftclose\}

```ts
protected readonly PanelLeftClose: typeof LucidePanelLeftClose = LucidePanelLeftClose;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:33](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L33)

---

### PanelLeftOpen \{#panelleftopen\}

```ts
protected readonly PanelLeftOpen: typeof LucidePanelLeftOpen = LucidePanelLeftOpen;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:34](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L34)

---

### prefs \{#prefs\}

```ts
protected readonly prefs: Signal<AdminPreferences>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:24](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L24)

---

### rail \{#rail\}

```ts
protected readonly rail: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:29](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L29)

---

### semiDark \{#semidark\}

```ts
protected readonly semiDark: Signal<string | undefined>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:30](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L30)

---

### shell \{#shell\}

```ts
protected readonly shell: AdminShell<LucideIconInput>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:20](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L20)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:21](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L21)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`

---

### ui \{#ui\}

```ts
protected readonly ui: Signal<ShellUiState>;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:23](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L23)

## Methods

### hoverIn() \{#hoverin\}

```ts
protected hoverIn(): void;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:45](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L45)

#### Returns

`void`

---

### hoverOut() \{#hoverout\}

```ts
protected hoverOut(): void;
```

Defined in: [rx-admin-angular/src/layout/sidebar.component.ts:49](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/layout/sidebar.component.ts#L49)

#### Returns

`void`
