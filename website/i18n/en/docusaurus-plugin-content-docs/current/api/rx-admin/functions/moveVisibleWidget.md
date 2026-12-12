# moveVisibleWidget()

```ts
function moveVisibleWidget(widget, from, to): WidgetKey[];
```

Defined in: [rx-admin/src/widgets/widget-order.ts:20](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/widgets/widget-order.ts#L20)

在可见部件列表内重排：只移动可见项，隐藏项相对顺序不变并保持在尾部。

## Parameters

| Parameter       | Type                                                                                                                                         | Description                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `widget`        | \{ `hidden`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; `order`: [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]; \} | 偏好里的部件配置。                                                                 |
| `widget.hidden` | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 被隐藏的部件；`preferences` 不可隐藏。                                             |
| `widget.order`  | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]                                                                                     | 部件顺序，始终是 [WidgetKey](/api/rx-admin/type-aliases/WidgetKey.md) 的一个排列。 |
| `from`          | `number`                                                                                                                                     | 可见列表内的起始下标。                                                             |
| `to`            | `number`                                                                                                                                     | 可见列表内的目标下标。                                                             |

## Returns

[`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]

新的完整顺序；下标越界或不变时返回原顺序副本。
