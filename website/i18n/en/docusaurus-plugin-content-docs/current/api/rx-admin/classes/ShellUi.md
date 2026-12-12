# ShellUi

Defined in: [rx-admin/src/layout/ui-state.ts:29](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L29)

外壳瞬时界面状态的持有者与动作集合。

## Implements

- [`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md)&lt;[`ShellUiState`](/api/rx-admin/interfaces/ShellUiState.md)&gt;

## Constructors

### Constructor

```ts
new ShellUi(): ShellUi;
```

#### Returns

`ShellUi`

## Accessors

### changes$ \{#changes\}

#### Get Signature

```ts
get changes$(): Observable<ShellUiState>;
```

Defined in: [rx-admin/src/layout/ui-state.ts:38](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L38)

回放当前状态并推送后续变更。

##### Returns

`Observable`&lt;[`ShellUiState`](/api/rx-admin/interfaces/ShellUiState.md)&gt;

回放当前值并推送后续变更的可观察对象。

#### Implementation of

[`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md).[`changes$`](/api/rx-admin/interfaces/ReadableStore.md#changes)

---

### value \{#value\}

#### Get Signature

```ts
get value(): ShellUiState;
```

Defined in: [rx-admin/src/layout/ui-state.ts:33](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L33)

当前状态的快照。

##### Returns

[`ShellUiState`](/api/rx-admin/interfaces/ShellUiState.md)

当前值的同步快照。

#### Implementation of

[`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md).[`value`](/api/rx-admin/interfaces/ReadableStore.md#value)

## Methods

### refresh() \{#refresh\}

```ts
refresh(): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:94](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L94)

刷新当前页面：递增刷新计数，内容区据此重建。

#### Returns

`void`

---

### setDrawer() \{#setdrawer\}

```ts
setDrawer(open): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:60](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L60)

设置移动端侧栏抽屉。

#### Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `open`    | `boolean` | 是否打开。  |

#### Returns

`void`

---

### setHoverExpanded() \{#sethoverexpanded\}

```ts
setHoverExpanded(expanded): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:68](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L68)

设置折叠侧栏的悬停展开。

#### Parameters

| Parameter  | Type      | Description |
| ---------- | --------- | ----------- |
| `expanded` | `boolean` | 是否展开。  |

#### Returns

`void`

---

### setMaximized() \{#setmaximized\}

```ts
setMaximized(maximized): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:81](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L81)

设置内容最大化。

#### Parameters

| Parameter   | Type      | Description  |
| ----------- | --------- | ------------ |
| `maximized` | `boolean` | 是否最大化。 |

#### Returns

`void`

---

### setNavigating() \{#setnavigating\}

```ts
setNavigating(navigating): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:102](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L102)

标记导航进行中。

#### Parameters

| Parameter    | Type      | Description  |
| ------------ | --------- | ------------ |
| `navigating` | `boolean` | 是否进行中。 |

#### Returns

`void`

---

### setPreferencesOpen() \{#setpreferencesopen\}

```ts
setPreferencesOpen(open): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:89](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L89)

打开 / 关闭偏好抽屉。

#### Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `open`    | `boolean` | 是否打开。  |

#### Returns

`void`

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:47](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L47)

订阅后续变更。

#### Parameters

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `listener` | (`value`) => `void` | 变更回调。  |

#### Returns

退订函数。

() => `void`

#### Implementation of

[`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md).[`subscribe`](/api/rx-admin/interfaces/ReadableStore.md#subscribe)

---

### toggleDrawer() \{#toggledrawer\}

```ts
toggleDrawer(): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:52](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L52)

切换移动端侧栏抽屉。

#### Returns

`void`

---

### toggleMaximize() \{#togglemaximize\}

```ts
toggleMaximize(): void;
```

Defined in: [rx-admin/src/layout/ui-state.ts:73](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L73)

切换内容最大化。

#### Returns

`void`
