# ShellTheme

Defined in: [rx-admin/src/shell/types.ts:79](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L79)

主题控制。

## Properties

### darkName \{#darkname\}

```ts
readonly darkName: string | undefined;
```

Defined in: [rx-admin/src/shell/types.ts:87](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L87)

半深色侧栏 / 顶栏使用的深色主题名；可选主题里没有深色主题时为 `undefined`。

---

### isDark \{#isdark\}

```ts
readonly isDark: ReadableStore<boolean>;
```

Defined in: [rx-admin/src/shell/types.ts:85](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L85)

当前是否深色。

---

### options \{#options\}

```ts
readonly options: readonly ThemeOption[];
```

Defined in: [rx-admin/src/shell/types.ts:81](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L81)

可选主题。

---

### resolved \{#resolved\}

```ts
readonly resolved: ReadableStore<string>;
```

Defined in: [rx-admin/src/shell/types.ts:83](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L83)

已解析的具体主题名（`system` 已按系统明暗解析）。

## Methods

### cycle() \{#cycle\}

```ts
cycle(): void;
```

Defined in: [rx-admin/src/shell/types.ts:94](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L94)

在 system → 浅色 → 深色 之间循环。

#### Returns

`void`

---

### label() \{#label\}

```ts
label(name): string;
```

Defined in: [rx-admin/src/shell/types.ts:99](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L99)

主题的显示名。

#### Parameters

| Parameter | Type     | Description         |
| --------- | -------- | ------------------- |
| `name`    | `string` | 主题名或 `system`。 |

#### Returns

`string`

---

### set() \{#set\}

```ts
set(name): void;
```

Defined in: [rx-admin/src/shell/types.ts:92](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/types.ts#L92)

选择主题。

#### Parameters

| Parameter | Type     | Description         |
| --------- | -------- | ------------------- |
| `name`    | `string` | 主题名或 `system`。 |

#### Returns

`void`
