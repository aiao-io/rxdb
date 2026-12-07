---
sidebar_label: 'QueryTableControllerOptions⟨T⟩'
---

# QueryTableControllerOptions`<T>`

Defined in: [rxio-model/dist/entity-table/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/headless.d.ts#L9)

查询表格的初始列表状态及数据源动作。

## Extends

- [`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                                         | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |

## Properties

### capabilities? \{#capabilities\}

```ts
readonly capabilities?: EntityCapabilities;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L71)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`capabilities`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#capabilities)

---

### load? \{#load\}

```ts
readonly load?: (context) =>
  | EntityListLoadResult<T>
  | Promise<EntityListLoadResult<T>>;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L73)

查询数据源；返回值过期时会自动丢弃。

#### Parameters

| Parameter | Type                                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| `context` | [`EntityListLoadContext`](/api/rxio-model-angular/interfaces/EntityListLoadContext.md) |

#### Returns

\| [`EntityListLoadResult`](/api/rxio-model-angular/interfaces/EntityListLoadResult.md)&lt;`T`&gt;
\| `Promise`&lt;[`EntityListLoadResult`](/api/rxio-model-angular/interfaces/EntityListLoadResult.md)&lt;`T`&gt;&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`load`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#load)

---

### onCreate? \{#oncreate\}

```ts
readonly onCreate?: (data) => T | Promise<T>;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L74)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `data`    | `Record`&lt;`string`, `unknown`&gt; |

#### Returns

`T` \| `Promise`&lt;`T`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`onCreate`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#oncreate)

---

### onDelete? \{#ondelete\}

```ts
readonly onDelete?: (record) => void | Promise<void>;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L76)

#### Parameters

| Parameter | Type |
| --------- | ---- |
| `record`  | `T`  |

#### Returns

`void` \| `Promise`&lt;`void`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`onDelete`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#ondelete)

---

### onUpdate? \{#onupdate\}

```ts
readonly onUpdate?: (record, changes) => void | T | Promise<void | T>;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L75)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `record`  | `T`                                 |
| `changes` | `Record`&lt;`string`, `unknown`&gt; |

#### Returns

`void` \| `T` \| `Promise`&lt;`void` \| `T`&gt;

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`onUpdate`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#onupdate)

---

### page? \{#page\}

```ts
readonly page?: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L68)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`page`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#page)

---

### pageSize? \{#pagesize\}

```ts
readonly pageSize?: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L69)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`pageSize`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#pagesize)

---

### query? \{#query\}

```ts
readonly query?: unknown;
```

Defined in: [rxio-model/dist/entity-table/headless.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/headless.d.ts#L10)

#### Overrides

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`query`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#query)

---

### records? \{#records\}

```ts
readonly records?: readonly T[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L70)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`records`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#records)

---

### sorts? \{#sorts\}

```ts
readonly sorts?: readonly OrderBy<string>[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L67)

#### Inherited from

[`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md).[`sorts`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md#sorts)
