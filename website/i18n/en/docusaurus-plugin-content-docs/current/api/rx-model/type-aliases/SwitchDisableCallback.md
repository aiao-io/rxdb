# SwitchDisableCallback

```ts
type SwitchDisableCallback = (args) => boolean;
```

Defined in: [packages/rx-model/src/entity-table/columns/column-utils.ts:592](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/columns/column-utils.ts#L592)

switch 禁用状态判断回调

## Parameters

| Parameter | Type                       | Description                           |
| --------- | -------------------------- | ------------------------------------- |
| `args`    | `StylePropertyFunctionArg` | VTable 回调参数（用于获取当前行记录） |

## Returns

`boolean`

true 表示禁用 switch
