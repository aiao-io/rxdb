# visibleWidgets()

```ts
function visibleWidgets(widget): WidgetKey[];
```

Defined in: [rx-admin/src/widgets/widget-order.ts:9](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/widgets/widget-order.ts#L9)

顶栏上可见的部件，按用户排定的顺序。

## Parameters

| Parameter       | Type                                                                                                                                         | Description                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `widget`        | \{ `hidden`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; `order`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; \} | 偏好里的部件配置。                                                                 |
| `widget.hidden` | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 被隐藏的部件；`preferences` 不可隐藏。                                             |
| `widget.order`  | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 部件顺序，始终是 [WidgetKey](/api/rx-admin/type-aliases/WidgetKey.md) 的一个排列。 |

## Returns

[`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]

可见部件。
