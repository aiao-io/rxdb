# getCellRecord

```ts
const getCellRecord: (args) => ColumnRecord | undefined;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:140](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L140)

通过 VTable 回调参数安全获取当前行记录

## Parameters

| Parameter | Type                       | Description     |
| --------- | -------------------------- | --------------- |
| `args`    | `StylePropertyFunctionArg` | VTable 回调参数 |

## Returns

`ColumnRecord` \| `undefined`

当前行记录；无法获取时返回 undefined
