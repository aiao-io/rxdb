# TabsStore

Defined in: [rx-admin/src/tabs/tabs-store.ts:80](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L80)

页签状态：打开 / 关闭 / 固定 / 排序 / 访问历史，并按偏好持久化到会话或本机。

## Remarks

路由器无关：外壳在每次路由变化后调用 [TabsStore.open](#open)，
关闭当前页签时本类返回应跳转的地址，由外壳调用路由器完成跳转。

## Implements

- [`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md)&lt;[`TabsState`](/api/rx-admin/interfaces/TabsState.md)&gt;

## Constructors

### Constructor

```ts
new TabsStore(options): TabsStore;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:102](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L102)

创建页签状态并从持久化介质恢复。

#### Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `options` | [`TabsStoreOptions`](/api/rx-admin/interfaces/TabsStoreOptions.md) | 配置与存储。 |

#### Returns

`TabsStore`

## Accessors

### changes$ \{#changes\}

#### Get Signature

```ts
get changes$(): Observable<TabsState>;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:94](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L94)

回放当前状态并推送后续变更。

##### Returns

`Observable`&lt;[`TabsState`](/api/rx-admin/interfaces/TabsState.md)&gt;

回放当前值并推送后续变更的可观察对象。

#### Implementation of

[`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md).[`changes$`](/api/rx-admin/interfaces/ReadableStore.md#changes)

---

### value \{#value\}

#### Get Signature

```ts
get value(): TabsState;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:89](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L89)

当前状态的同步快照。

##### Returns

[`TabsState`](/api/rx-admin/interfaces/TabsState.md)

当前值的同步快照。

#### Implementation of

[`ReadableStore`](/api/rx-admin/interfaces/ReadableStore.md).[`value`](/api/rx-admin/interfaces/ReadableStore.md#value)

## Methods

### close() \{#close\}

```ts
close(key): CloseOutcome;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:141](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L141)

关闭页签。

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `key`     | `string` | 页签键。    |

#### Returns

[`CloseOutcome`](/api/rx-admin/type-aliases/CloseOutcome.md)

应跳转的地址，见 [CloseOutcome](/api/rx-admin/type-aliases/CloseOutcome.md)。

---

### closeAll() \{#closeall\}

```ts
closeAll(): CloseOutcome;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:176](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L176)

关闭全部非固定页签。

#### Returns

[`CloseOutcome`](/api/rx-admin/type-aliases/CloseOutcome.md)

见 [CloseOutcome](/api/rx-admin/type-aliases/CloseOutcome.md)。

---

### closeLeft() \{#closeleft\}

```ts
closeLeft(key): CloseOutcome;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:159](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L159)

关闭左侧页签。

#### Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `key`     | `string` | 基准页签键。 |

#### Returns

[`CloseOutcome`](/api/rx-admin/type-aliases/CloseOutcome.md)

见 [CloseOutcome](/api/rx-admin/type-aliases/CloseOutcome.md)。

---

### closeOthers() \{#closeothers\}

```ts
closeOthers(key): CloseOutcome;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:150](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L150)

关闭其余页签。

#### Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `key`     | `string` | 保留的页签键。 |

#### Returns

[`CloseOutcome`](/api/rx-admin/type-aliases/CloseOutcome.md)

见 [CloseOutcome](/api/rx-admin/type-aliases/CloseOutcome.md)。

---

### closeRight() \{#closeright\}

```ts
closeRight(key): CloseOutcome;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:168](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L168)

关闭右侧页签。

#### Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `key`     | `string` | 基准页签键。 |

#### Returns

[`CloseOutcome`](/api/rx-admin/type-aliases/CloseOutcome.md)

见 [CloseOutcome](/api/rx-admin/type-aliases/CloseOutcome.md)。

---

### deactivate() \{#deactivate\}

```ts
deactivate(): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:132](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L132)

当前路由不属于任何页签时，清除活动状态并保留已有页签与访问历史。

#### Returns

`void`

---

### destroy() \{#destroy\}

```ts
destroy(): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:206](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L206)

停止跟随偏好变化。

#### Returns

`void`

---

### open() \{#open\}

```ts
open(url, title): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:125](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L125)

打开或激活页签（路由变化后调用）。

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `url`     | `string` | 当前地址。  |
| `title`   | `string` | 标题。      |

#### Returns

`void`

---

### reorder() \{#reorder\}

```ts
reorder(key, toIndex): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:193](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L193)

移动页签。

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `key`     | `string` | 页签键。    |
| `toIndex` | `number` | 目标下标。  |

#### Returns

`void`

---

### retitle() \{#retitle\}

```ts
retitle(resolve): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:201](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L201)

重新解析标题（语言切换、菜单更新后）。

#### Parameters

| Parameter | Type                               | Description                            |
| --------- | ---------------------------------- | -------------------------------------- |
| `resolve` | (`url`) => `string` \| `undefined` | 由地址返回标题，`undefined` 保持原样。 |

#### Returns

`void`

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:116](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L116)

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

### togglePin() \{#togglepin\}

```ts
togglePin(key): void;
```

Defined in: [rx-admin/src/tabs/tabs-store.ts:184](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-store.ts#L184)

切换固定状态。

#### Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `key`     | `string` | 页签键。    |

#### Returns

`void`
