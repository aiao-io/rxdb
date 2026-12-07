---
sidebar_label: 'EntityListSnapshot⟨T⟩'
---

# EntityListSnapshot`<T>`

Defined in: [rxio-model/dist/entity-list/headless.d.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L5)

当前查询、分页、选择、记录及能力约束的列表快照。

## Extended by

- [`QueryTableSnapshot`](/api/rxio-model-angular/interfaces/QueryTableSnapshot.md)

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

---

### error \{#error\}

```ts
readonly error: unknown;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L17)

---

### hasNext \{#hasnext\}

```ts
readonly hasNext: boolean | undefined;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L14)

是否还有下一页；数据源未提供总数时为空。

---

### loading \{#loading\}

```ts
readonly loading: boolean;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L16)

---

### page \{#page\}

```ts
readonly page: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L8)

---

### pageSize \{#pagesize\}

```ts
readonly pageSize: number;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L9)

---

### query \{#query\}

```ts
readonly query: unknown;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L6)

---

### records \{#records\}

```ts
readonly records: readonly T[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L10)

---

### selectedIds \{#selectedids\}

```ts
readonly selectedIds: readonly string[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L15)

---

### sorts \{#sorts\}

```ts
readonly sorts: readonly OrderBy<string>[];
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L7)

---

### total \{#total\}

```ts
readonly total: number | undefined;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L12)

已知总数；数据源未提供时为空。
