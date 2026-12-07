---
sidebar_label: 'QueryTableSnapshot⟨T⟩'
---

# QueryTableSnapshot`<T>`

Defined in: [rxio-model/src/entity-table/headless.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/headless.ts#L11)

查询表格复用列表状态的无渲染快照。

## Extends

- [`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                                 | Default type                                                       |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) |

## Properties

### capabilities? \{#capabilities\}

```ts
readonly capabilities?: EntityCapabilities;
```

Defined in: [rxio-model/src/entity-list/headless.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L21)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`capabilities`](/api/rxio-model/interfaces/EntityListSnapshot.md#capabilities)

---

### error \{#error\}

```ts
readonly error: unknown;
```

Defined in: [rxio-model/src/entity-list/headless.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L20)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`error`](/api/rxio-model/interfaces/EntityListSnapshot.md#error)

---

### hasNext \{#hasnext\}

```ts
readonly hasNext: boolean | undefined;
```

Defined in: [rxio-model/src/entity-list/headless.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L17)

是否还有下一页；数据源未提供总数时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`hasNext`](/api/rxio-model/interfaces/EntityListSnapshot.md#hasnext)

---

### loading \{#loading\}

```ts
readonly loading: boolean;
```

Defined in: [rxio-model/src/entity-list/headless.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L19)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`loading`](/api/rxio-model/interfaces/EntityListSnapshot.md#loading)

---

### page \{#page\}

```ts
readonly page: number;
```

Defined in: [rxio-model/src/entity-list/headless.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L11)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`page`](/api/rxio-model/interfaces/EntityListSnapshot.md#page)

---

### pageSize \{#pagesize\}

```ts
readonly pageSize: number;
```

Defined in: [rxio-model/src/entity-list/headless.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L12)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`pageSize`](/api/rxio-model/interfaces/EntityListSnapshot.md#pagesize)

---

### query \{#query\}

```ts
readonly query: unknown;
```

Defined in: [rxio-model/src/entity-table/headless.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/headless.ts#L12)

#### Overrides

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`query`](/api/rxio-model/interfaces/EntityListSnapshot.md#query)

---

### records \{#records\}

```ts
readonly records: readonly T[];
```

Defined in: [rxio-model/src/entity-list/headless.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L13)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`records`](/api/rxio-model/interfaces/EntityListSnapshot.md#records)

---

### selectedIds \{#selectedids\}

```ts
readonly selectedIds: readonly string[];
```

Defined in: [rxio-model/src/entity-list/headless.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L18)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`selectedIds`](/api/rxio-model/interfaces/EntityListSnapshot.md#selectedids)

---

### sorts \{#sorts\}

```ts
readonly sorts: readonly OrderBy<string>[];
```

Defined in: [rxio-model/src/entity-list/headless.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L10)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`sorts`](/api/rxio-model/interfaces/EntityListSnapshot.md#sorts)

---

### total \{#total\}

```ts
readonly total: number | undefined;
```

Defined in: [rxio-model/src/entity-list/headless.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/headless.ts#L15)

已知总数；数据源未提供时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model/interfaces/EntityListSnapshot.md).[`total`](/api/rxio-model/interfaces/EntityListSnapshot.md#total)
