---
sidebar_label: 'Store⟨T⟩'
---

# Store`<T>`

Defined in: [store.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L24)

可写的响应式存储，按引用去重。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Implements

- [`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md)&lt;`T`&gt;

## Constructors

### Constructor

```ts
new Store<T>(initial): Store<T>;
```

Defined in: [store.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L38)

创建存储。

#### Parameters

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| `initial` | `T`  | 初始值。    |

#### Returns

`Store`&lt;`T`&gt;

## Properties

### changes$ \{#changes\}

```ts
readonly changes$: Observable<T>;
```

Defined in: [store.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L27)

回放当前值并推送后续变更。

#### Implementation of

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`changes$`](/api/rxio-admin/interfaces/ReadableStore.md#changes)

## Accessors

### value \{#value\}

#### Get Signature

```ts
get value(): T;
```

Defined in: [store.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L30)

当前值的同步快照。

##### Returns

`T`

当前值的同步快照。

#### Implementation of

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`value`](/api/rxio-admin/interfaces/ReadableStore.md#value)

## Methods

### set() \{#set\}

```ts
set(next): void;
```

Defined in: [store.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L47)

写入新值；与当前值同引用时不通知。

#### Parameters

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| `next`    | `T`  | 新值。      |

#### Returns

`void`

---

### subscribe() \{#subscribe\}

```ts
subscribe(listener): () => void;
```

Defined in: [store.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L65)

订阅后续变更。

#### Parameters

| Parameter  | Type                | Description |
| ---------- | ------------------- | ----------- |
| `listener` | (`value`) => `void` | 变更回调。  |

#### Returns

退订函数。

() => `void`

#### Implementation of

[`ReadableStore`](/api/rxio-admin/interfaces/ReadableStore.md).[`subscribe`](/api/rxio-admin/interfaces/ReadableStore.md#subscribe)

---

### update() \{#update\}

```ts
update(project): void;
```

Defined in: [store.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/store.ts#L56)

以当前值计算下一个值。

#### Parameters

| Parameter | Type               | Description |
| --------- | ------------------ | ----------- |
| `project` | (`current`) => `T` | 纯函数。    |

#### Returns

`void`
