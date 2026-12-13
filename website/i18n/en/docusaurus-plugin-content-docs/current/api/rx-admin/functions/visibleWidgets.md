# visibleWidgets()

```ts
function visibleWidgets(widget): WidgetKey[];
```

Defined in: [packages/rx-admin/src/widgets/widget-order.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/widget-order.ts#L9)

顶栏上可见的部件，按用户排定的顺序。

## Parameters

| Parameter       | Type                                                                                                                                         | Description                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `widget`        | \{ `hidden`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; `order`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; \} | 偏好里的部件配置。                                                       |
| `widget.hidden` | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 被隐藏的部件；`preferences` 与登记时标记为不可隐藏的自定义部件不可隐藏。 |
| `widget.order`  | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 部件顺序，始终是内置部件与已登记自定义部件的一个排列。                   |

## Returns

[`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]

可见部件。
