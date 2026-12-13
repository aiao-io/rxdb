# toggleWidgetHidden()

```ts
function toggleWidgetHidden(hidden, key, pinned?): WidgetKey[];
```

Defined in: [packages/rx-admin/src/widgets/widget-order.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/widget-order.ts#L98)

切换部件的显隐；不可隐藏的部件（设置入口与登记时标记的自定义部件）保持显示。

## Parameters

| Parameter | Type                                                              | Default value    | Description                                                                       |
| --------- | ----------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `hidden`  | readonly [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[] | `undefined`      | 当前隐藏集合。                                                                    |
| `key`     | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)            | `undefined`      | 部件键。                                                                          |
| `pinned?` | readonly [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[] | `PINNED_WIDGETS` | 不可隐藏的部件，缺省只有设置入口；有自定义部件时传 `shell.widgetCatalog.pinned`。 |

## Returns

[`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]

新的隐藏集合。
