# RecordDeletePredicate

```ts
type RecordDeletePredicate = (record) => boolean;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:182](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L182)

判定某一行能否删除；`actionsColumn` 逐行调用

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `record`  | `Readonly`&lt;`Record`&lt;`string`, `unknown`&gt;&gt; |

## Returns

`boolean`
