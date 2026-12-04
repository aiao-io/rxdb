# SwitchDisableCallback

```ts
type SwitchDisableCallback = (args) => boolean;
```

Defined in: [rx-model/dist/entity-table/columns/column-utils.d.ts:147](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/columns/column-utils.d.ts#L147)

switch 禁用状态判断回调

## Parameters

| Parameter | Type                       | Description                           |
| --------- | -------------------------- | ------------------------------------- |
| `args`    | `StylePropertyFunctionArg` | VTable 回调参数（用于获取当前行记录） |

## Returns

`boolean`

true 表示禁用 switch
