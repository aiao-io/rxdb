# pinsSingleOrderDomain()

```ts
function pinsSingleOrderDomain(groupFields, fixedQuery): boolean;
```

Defined in: [rxio-model/dist/entity-list/manual-order-list.d.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/manual-order-list.d.ts#L44)

固定查询是否恰好钉住一条完整的排序域

## Parameters

| Parameter     | Type                                                                                    | Description        |
| ------------- | --------------------------------------------------------------------------------------- | ------------------ |
| `groupFields` | readonly `string`[]                                                                     | 实体声明的分组字段 |
| `fixedQuery`  | [`ListFixedQuery`](/api/rxio-model-angular/interfaces/ListFixedQuery.md) \| `undefined` | 列表的固定查询     |

## Returns

`boolean`

整表排序要求没有固定条件；分组排序要求只有对全部分组字段各一条等值（或 `null`）条件
