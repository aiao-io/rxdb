# toggleWidgetHidden()

```ts
function toggleWidgetHidden(hidden, key): WidgetKey[];
```

Defined in: [widgets/widget-order.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/widget-order.ts#L36)

切换部件的显隐；设置入口不可隐藏。

## Parameters

| Parameter | Type                                                                | Description    |
| --------- | ------------------------------------------------------------------- | -------------- |
| `hidden`  | readonly [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[] | 当前隐藏集合。 |
| `key`     | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)            | 部件键。       |

## Returns

[`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]

新的隐藏集合。
