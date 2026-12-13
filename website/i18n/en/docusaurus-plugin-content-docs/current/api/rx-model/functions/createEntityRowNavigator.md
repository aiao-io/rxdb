# createEntityRowNavigator()

```ts
function createEntityRowNavigator(options): EntityRowNavigator;
```

Defined in: [packages/rx-model/src/entity-table/vtable/row-navigator.ts:418](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/row-navigator.ts#L418)

创建行级键盘入口。

## Parameters

| Parameter | Type                                                                                 | Description                  |
| --------- | ------------------------------------------------------------------------------------ | ---------------------------- |
| `options` | [`EntityRowNavigatorOptions`](/api/rx-model/interfaces/EntityRowNavigatorOptions.md) | 宿主、表格实例与行内操作回调 |

## Returns

[`EntityRowNavigator`](/api/rx-model/classes/EntityRowNavigator.md)

行级键盘入口；记录或列变化时调用 [EntityRowNavigator.update](/api/rx-model/classes/EntityRowNavigator.md#update)，卸载时调用 [EntityRowNavigator.destroy](/api/rx-model/classes/EntityRowNavigator.md#destroy)
