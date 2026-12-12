# Brand()

```ts
function Brand(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [rx-admin-react/src/layout/sidebar.tsx:28](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/sidebar.tsx#L28)

品牌区：Logo 图片、图标与应用名，点击回首页。

## Parameters

| Parameter | Type                                                         | Description |
| --------- | ------------------------------------------------------------ | ----------- |
| `props`   | [`BrandProps`](/api/rx-admin-react/interfaces/BrandProps.md) | 图标。      |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

品牌元素；偏好关闭 Logo 时为空。
