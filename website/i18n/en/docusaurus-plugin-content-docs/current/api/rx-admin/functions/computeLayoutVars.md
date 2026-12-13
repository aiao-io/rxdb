# computeLayoutVars()

```ts
function computeLayoutVars(layout): Record<string, string>;
```

Defined in: [rx-admin/src/shell/root-binding.ts:21](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/shell/root-binding.ts#L21)

布局写入根节点的 CSS 变量，样式表与三端壳共用同一份数值。

## Parameters

| Parameter | Type                                                     | Description    |
| --------- | -------------------------------------------------------- | -------------- |
| `layout`  | [`LayoutState`](/api/rx-admin/interfaces/LayoutState.md) | 推导出的布局。 |

## Returns

`Record`&lt;`string`, `string`&gt;

变量名到值。
