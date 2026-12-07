# computeLayoutVars()

```ts
function computeLayoutVars(layout): Record<string, string>;
```

Defined in: [shell/root-binding.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/root-binding.ts#L21)

布局写入根节点的 CSS 变量，样式表与三端壳共用同一份数值。

## Parameters

| Parameter | Type                                                       | Description    |
| --------- | ---------------------------------------------------------- | -------------- |
| `layout`  | [`LayoutState`](/api/rxio-admin/interfaces/LayoutState.md) | 推导出的布局。 |

## Returns

`Record`&lt;`string`, `string`&gt;

变量名到值。
