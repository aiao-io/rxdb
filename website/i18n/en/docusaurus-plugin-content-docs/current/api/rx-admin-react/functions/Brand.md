# Brand()

```ts
function Brand(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [packages/rx-admin-react/src/layout/sidebar.tsx:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/layout/sidebar.tsx#L29)

品牌区：Logo 图片、图标与应用名，点击回首页。

## Parameters

| Parameter | Type                                                         | Description |
| --------- | ------------------------------------------------------------ | ----------- |
| `props`   | [`BrandProps`](/api/rx-admin-react/interfaces/BrandProps.md) | 图标。      |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

品牌元素；偏好关闭 Logo 时为空。
