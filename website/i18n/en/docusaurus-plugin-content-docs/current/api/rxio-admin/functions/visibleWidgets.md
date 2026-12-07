# visibleWidgets()

```ts
function visibleWidgets(widget): WidgetKey[];
```

Defined in: [widgets/widget-order.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/widget-order.ts#L9)

顶栏上可见的部件，按用户排定的顺序。

## Parameters

| Parameter       | Type                                                                                                                                             | Description                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `widget`        | \{ `hidden`: [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]; `order`: [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]; \} | 偏好里的部件配置。                                                                   |
| `widget.hidden` | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]                                                                                       | 被隐藏的部件；`preferences` 不可隐藏。                                               |
| `widget.order`  | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]                                                                                       | 部件顺序，始终是 [WidgetKey](/api/rxio-admin/type-aliases/WidgetKey.md) 的一个排列。 |

## Returns

[`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]

可见部件。
