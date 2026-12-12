# AdminPreferencesDrawerComponent

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:22](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L22)

偏好抽屉：由 schema 驱动的五个页签，页脚提供重置 / 复制 / 导入配置。
以原生模态 `<dialog>` 呈现，焦点陷阱、Esc 与背景惰性由浏览器负责。

## Constructors

### Constructor

```ts
new AdminPreferencesDrawerComponent(): AdminPreferencesDrawerComponent;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:36](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L36)

#### Returns

`AdminPreferencesDrawerComponent`

## Properties

### active \{#active\}

```ts
protected readonly active: WritableSignal<PreferenceTab>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:30](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L30)

---

### copyState \{#copystate\}

```ts
protected readonly copyState: WritableSignal<"copy" | "copied" | "copyFailed">;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:32](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L32)

---

### current \{#current\}

```ts
protected readonly current: Signal<DrawerTab>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:33](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L33)

---

### hasDiff \{#hasdiff\}

```ts
protected readonly hasDiff: Signal<boolean>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:29](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L29)

---

### importing \{#importing\}

```ts
protected readonly importing: WritableSignal<boolean>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:31](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L31)

---

### shell \{#shell\}

```ts
protected readonly shell: AdminShell<LucideIconInput>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:25](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L25)

---

### t \{#t\}

```ts
protected readonly t: (key, params?) => string;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:26](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L26)

翻译外壳文案。

#### Parameters

| Parameter | Type                                | Description |
| --------- | ----------------------------------- | ----------- |
| `key`     | `string`                            | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt; | ICU 参数。  |

#### Returns

`string`

---

### tabs \{#tabs\}

```ts
protected readonly tabs: Signal<readonly DrawerTab[]>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:28](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L28)

---

### ui \{#ui\}

```ts
protected readonly ui: Signal<ShellUiState>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:27](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L27)

---

### X \{#x\}

```ts
protected readonly X: typeof LucideX = LucideX;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:34](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L34)

## Methods

### close() \{#close\}

```ts
protected close(): void;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:40](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L40)

#### Returns

`void`

---

### copy() \{#copy\}

```ts
protected copy(): Promise<void>;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:58](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L58)

#### Returns

`Promise`&lt;`void`&gt;

---

### isLabelled() \{#islabelled\}

```ts
protected isLabelled(row): boolean;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:54](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L54)

部件与快捷键列表自带每一项的标签，设置行本身不渲染标题。

#### Parameters

| Parameter | Type                                                 |
| --------- | ---------------------------------------------------- |
| `row`     | [`DrawerRow`](/api/rx-admin/interfaces/DrawerRow.md) |

#### Returns

`boolean`

---

### isStacked() \{#isstacked\}

```ts
protected isStacked(row): boolean;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:49](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L49)

标题与控件独占一行（控件在标题下方）的设置行。

#### Parameters

| Parameter | Type                                                 |
| --------- | ---------------------------------------------------- |
| `row`     | [`DrawerRow`](/api/rx-admin/interfaces/DrawerRow.md) |

#### Returns

`boolean`

---

### onBackdropClick() \{#onbackdropclick\}

```ts
protected onBackdropClick(event): void;
```

Defined in: [rx-admin-angular/src/preferences/preferences-drawer.component.ts:44](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-angular/src/preferences/preferences-drawer.component.ts#L44)

#### Parameters

| Parameter | Type         |
| --------- | ------------ |
| `event`   | `MouseEvent` |

#### Returns

`void`
