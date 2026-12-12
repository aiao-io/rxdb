# computeLayoutVars()

```ts
function computeLayoutVars(layout): Record<string, string>;
```

Defined in: [rx-admin/src/shell/root-binding.ts:21](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/root-binding.ts#L21)

布局写入根节点的 CSS 变量，样式表与三端壳共用同一份数值。

## Parameters

| Parameter | Type                                                     | Description    |
| --------- | -------------------------------------------------------- | -------------- |
| `layout`  | [`LayoutState`](/api/rx-admin/interfaces/LayoutState.md) | 推导出的布局。 |

## Returns

`Record`&lt;`string`, `string`&gt;

变量名到值。
