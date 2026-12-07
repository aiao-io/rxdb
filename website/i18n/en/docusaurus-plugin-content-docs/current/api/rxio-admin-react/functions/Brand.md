# Brand()

```ts
function Brand(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/sidebar.tsx:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/sidebar.tsx#L28)

品牌区：Logo 图片、图标与应用名，点击回首页。

## Parameters

| Parameter | Type                                                           | Description |
| --------- | -------------------------------------------------------------- | ----------- |
| `props`   | [`BrandProps`](/api/rxio-admin-react/interfaces/BrandProps.md) | 图标。      |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

品牌元素；偏好关闭 Logo 时为空。
