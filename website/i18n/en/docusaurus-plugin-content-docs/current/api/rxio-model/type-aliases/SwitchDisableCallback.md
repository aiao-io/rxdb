# SwitchDisableCallback

```ts
type SwitchDisableCallback = (args) => boolean;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:569](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L569)

switch 禁用状态判断回调

## Parameters

| Parameter | Type                       | Description                           |
| --------- | -------------------------- | ------------------------------------- |
| `args`    | `StylePropertyFunctionArg` | VTable 回调参数（用于获取当前行记录） |

## Returns

`boolean`

true 表示禁用 switch
