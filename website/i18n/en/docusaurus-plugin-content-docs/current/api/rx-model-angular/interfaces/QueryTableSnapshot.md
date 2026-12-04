---
sidebar_label: 'QueryTableSnapshot⟨T⟩'
---

# QueryTableSnapshot`<T>`

Defined in: [rx-model/dist/entity-table/headless.d.ts:5](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/headless.d.ts#L5)

查询表格复用列表状态的无渲染快照。

## Extends

- [`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md)&lt;`T`&gt;

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) |

## Properties

### capabilities? \{#capabilities\}

```ts
readonly capabilities?: EntityCapabilities;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:18](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L18)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`capabilities`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#capabilities)

---

### error \{#error\}

```ts
readonly error: unknown;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L17)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`error`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#error)

---

### hasNext \{#hasnext\}

```ts
readonly hasNext: boolean | undefined;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:14](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L14)

是否还有下一页；数据源未提供总数时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`hasNext`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#hasnext)

---

### loading \{#loading\}

```ts
readonly loading: boolean;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:16](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L16)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`loading`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#loading)

---

### page \{#page\}

```ts
readonly page: number;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:8](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L8)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`page`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#page)

---

### pageSize \{#pagesize\}

```ts
readonly pageSize: number;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:9](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L9)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`pageSize`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#pagesize)

---

### query \{#query\}

```ts
readonly query: unknown;
```

Defined in: [rx-model/dist/entity-table/headless.d.ts:6](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/headless.d.ts#L6)

#### Overrides

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`query`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#query)

---

### records \{#records\}

```ts
readonly records: readonly T[];
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L10)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`records`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#records)

---

### selectedIds \{#selectedids\}

```ts
readonly selectedIds: readonly string[];
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:15](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L15)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`selectedIds`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#selectedids)

---

### sorts \{#sorts\}

```ts
readonly sorts: readonly OrderBy<string>[];
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:7](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L7)

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`sorts`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#sorts)

---

### total \{#total\}

```ts
readonly total: number | undefined;
```

Defined in: [rx-model/dist/entity-list/headless.d.ts:12](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/headless.d.ts#L12)

已知总数；数据源未提供时为空。

#### Inherited from

[`EntityListSnapshot`](/api/rx-model-angular/interfaces/EntityListSnapshot.md).[`total`](/api/rx-model-angular/interfaces/EntityListSnapshot.md#total)
