# toggleWidgetHidden()

```ts
function toggleWidgetHidden(hidden, key): WidgetKey[];
```

Defined in: [widgets/widget-order.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/widget-order.ts#L36)

切换部件的显隐；设置入口不可隐藏。

## Parameters

| Parameter | Type                                                                | Description    |
| --------- | ------------------------------------------------------------------- | -------------- |
| `hidden`  | readonly [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[] | 当前隐藏集合。 |
| `key`     | [`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)            | 部件键。       |

## Returns

[`WidgetKey`](/api/rxio-admin/type-aliases/WidgetKey.md)[]

新的隐藏集合。
