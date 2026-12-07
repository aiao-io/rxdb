# Brand()

```ts
function Brand(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/sidebar.tsx:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/sidebar.tsx#L28)

品牌区：Logo 图片、图标与应用名，点击回首页。

## Parameters

| Parameter | Type                                                           | Description |
| --------- | -------------------------------------------------------------- | ----------- |
| `props`   | [`BrandProps`](/api/rxio-admin-react/interfaces/BrandProps.md) | 图标。      |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

品牌元素；偏好关闭 Logo 时为空。
