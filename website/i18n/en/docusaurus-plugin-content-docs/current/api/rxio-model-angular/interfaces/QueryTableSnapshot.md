---
sidebar_label: 'QueryTableSnapshot⟨T⟩'
---

# QueryTableSnapshot`<T>`

Defined in: [rxio-model/dist/entity-table/headless.d.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/headless.d.ts#L5)

查询表格复用列表状态的无渲染快照。

## Extends

- [`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                                         | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |

## Properties

### capabilities? \{#capabilities\}

```ts
readonly capabilities?: EntityCapabilities;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L18)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`capabilities`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#capabilities)

---

### error \{#error\}

```ts
readonly error: unknown;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L17)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`error`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#error)

---

### hasNext \{#hasnext\}

```ts
readonly hasNext: boolean | undefined;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L14)

是否还有下一页；数据源未提供总数时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`hasNext`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#hasnext)

---

### loading \{#loading\}

```ts
readonly loading: boolean;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L16)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`loading`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#loading)

---

### page \{#page\}

```ts
readonly page: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L8)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`page`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#page)

---

### pageSize \{#pagesize\}

```ts
readonly pageSize: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L9)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`pageSize`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#pagesize)

---

### query \{#query\}

```ts
readonly query: unknown;
```

Defined in: [rxio-model/dist/entity-table/headless.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/headless.d.ts#L6)

#### Overrides

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`query`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#query)

---

### records \{#records\}

```ts
readonly records: readonly T[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L10)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`records`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#records)

---

### selectedIds \{#selectedids\}

```ts
readonly selectedIds: readonly string[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L15)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`selectedIds`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#selectedids)

---

### sorts \{#sorts\}

```ts
readonly sorts: readonly OrderBy<string>[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L7)

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`sorts`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#sorts)

---

### total \{#total\}

```ts
readonly total: number | undefined;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L12)

已知总数；数据源未提供时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md).[`total`](/api/rxio-model-angular/interfaces/EntityListSnapshot.md#total)
