# toggleWidgetHidden()

```ts
function toggleWidgetHidden(hidden, key): WidgetKey[];
```

Defined in: [rx-admin/src/widgets/widget-order.ts:36](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/widgets/widget-order.ts#L36)

切换部件的显隐；设置入口不可隐藏。

## Parameters

| Parameter | Type                                                              | Description    |
| --------- | ----------------------------------------------------------------- | -------------- |
| `hidden`  | readonly [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[] | 当前隐藏集合。 |
| `key`     | [`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)            | 部件键。       |

## Returns

[`WidgetKey`](/api/rx-admin/type-aliases/WidgetKey.md)[]

新的隐藏集合。
