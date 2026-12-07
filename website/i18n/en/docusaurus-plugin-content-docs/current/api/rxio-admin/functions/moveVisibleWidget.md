# moveVisibleWidget()

```ts
function moveVisibleWidget(widget, from, to): WidgetKey[];
```

Defined in: [widgets/widget-order.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/widget-order.ts#L20)

在可见部件列表内重排：只移动可见项，隐藏项相对顺序不变并保持在尾部。

## Parameters

| Parameter       | Type                                                                                                                                             | Description                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `widget`        | \{ `hidden`: [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]; `order`: [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]; \} | 偏好里的部件配置。                                                                   |
| `widget.hidden` | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]                                                                                       | 被隐藏的部件；`preferences` 不可隐藏。                                               |
| `widget.order`  | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]                                                                                       | 部件顺序，始终是 [WidgetKey](/api/rxio-admin/type-aliases/WidgetKey.md) 的一个排列。 |
| `from`          | `number`                                                                                                                                         | 可见列表内的起始下标。                                                               |
| `to`            | `number`                                                                                                                                         | 可见列表内的目标下标。                                                               |

## Returns

[`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]

新的完整顺序；下标越界或不变时返回原顺序副本。
