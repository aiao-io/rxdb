# EntityInstance

```ts
type EntityInstance = object;
```

Defined in: [rxio-model/dist/entity-list/types.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/types.d.ts#L12)

RxDB 实体实例（用于 CRUD 操作）。

三端组件库（Angular / React / Vue）此前各自内联了同形副本，现收敛到核心包
统一透传：Angular / Vue 经包根 `export *` 链、React 经 entity-list 模块显式再导出。

## Indexable

```ts
[key: string]: unknown
```

## Properties

| Property                      | Modifier   | Type     | Defined in                                         |
| ----------------------------- | ---------- | -------- | -------------------------------------------------- |
| <a id="property-id"></a> `id` | `readonly` | `string` | packages/rxio-model/dist/entity-list/types.d.ts:14 |

## Methods

### remove() \{#remove\}

```ts
remove(): Promise<void>;
```

Defined in: [rxio-model/dist/entity-list/types.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/types.d.ts#L16)

#### Returns

`Promise`&lt;`void`&gt;

---

### save() \{#save\}

```ts
save(): Promise<void>;
```

Defined in: [rxio-model/dist/entity-list/types.d.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/types.d.ts#L15)

#### Returns

`Promise`&lt;`void`&gt;
