---
sidebar_label: 'QueryTableControllerOptions⟨T⟩'
---

# QueryTableControllerOptions`<T>`

Defined in: [rxio-model/src/entity-table/headless.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/headless.ts#L15)

查询表格的初始列表状态及数据源动作。

## Extends

- [`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                                 | Default type                                                       |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) |

## Properties

### capabilities? \{#capabilities\}

```ts
readonly capabilities?: EntityCapabilities;
```

Defined in: [rxio-model/src/entity-list/headless.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L59)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`capabilities`](/api/rxio-model/interfaces/EntityListControllerOptions.md#capabilities)

---

### load? \{#load\}

```ts
readonly load?: (context) =>
  | EntityListLoadResult<T>
  | Promise<EntityListLoadResult<T>>;
```

Defined in: [rxio-model/src/entity-list/headless.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L61)

查询数据源；返回值过期时会自动丢弃。

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `context` | [`EntityListLoadContext`](/api/rxio-model/interfaces/EntityListLoadContext.md) |

#### Returns

\| [`EntityListLoadResult`](/api/rxio-model/interfaces/EntityListLoadResult.md)&lt;`T`&gt;
\| `Promise`&lt;[`EntityListLoadResult`](/api/rxio-model/interfaces/EntityListLoadResult.md)&lt;`T`&gt;&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`load`](/api/rxio-model/interfaces/EntityListControllerOptions.md#load)

---

### onCreate? \{#oncreate\}

```ts
readonly onCreate?: (data) => T | Promise<T>;
```

Defined in: [rxio-model/src/entity-list/headless.ts:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L62)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `data`    | `Record`&lt;`string`, `unknown`&gt; |

#### Returns

`T` \| `Promise`&lt;`T`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`onCreate`](/api/rxio-model/interfaces/EntityListControllerOptions.md#oncreate)

---

### onDelete? \{#ondelete\}

```ts
readonly onDelete?: (record) => void | Promise<void>;
```

Defined in: [rxio-model/src/entity-list/headless.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L64)

#### Parameters

| Parameter | Type |
| --------- | ---- |
| `record`  | `T`  |

#### Returns

`void` \| `Promise`&lt;`void`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`onDelete`](/api/rxio-model/interfaces/EntityListControllerOptions.md#ondelete)

---

### onUpdate? \{#onupdate\}

```ts
readonly onUpdate?: (record, changes) => void | T | Promise<void | T>;
```

Defined in: [rxio-model/src/entity-list/headless.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L63)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `record`  | `T`                                 |
| `changes` | `Record`&lt;`string`, `unknown`&gt; |

#### Returns

`void` \| `T` \| `Promise`&lt;`void` \| `T`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`onUpdate`](/api/rxio-model/interfaces/EntityListControllerOptions.md#onupdate)

---

### page? \{#page\}

```ts
readonly page?: number;
```

Defined in: [rxio-model/src/entity-list/headless.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L56)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`page`](/api/rxio-model/interfaces/EntityListControllerOptions.md#page)

---

### pageSize? \{#pagesize\}

```ts
readonly pageSize?: number;
```

Defined in: [rxio-model/src/entity-list/headless.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L57)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`pageSize`](/api/rxio-model/interfaces/EntityListControllerOptions.md#pagesize)

---

### query? \{#query\}

```ts
readonly query?: unknown;
```

Defined in: [rxio-model/src/entity-table/headless.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/headless.ts#L18)

#### Overrides

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`query`](/api/rxio-model/interfaces/EntityListControllerOptions.md#query)

---

### records? \{#records\}

```ts
readonly records?: readonly T[];
```

Defined in: [rxio-model/src/entity-list/headless.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L58)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`records`](/api/rxio-model/interfaces/EntityListControllerOptions.md#records)

---

### sorts? \{#sorts\}

```ts
readonly sorts?: readonly OrderBy<string>[];
```

Defined in: [rxio-model/src/entity-list/headless.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L55)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md).[`sorts`](/api/rxio-model/interfaces/EntityListControllerOptions.md#sorts)
