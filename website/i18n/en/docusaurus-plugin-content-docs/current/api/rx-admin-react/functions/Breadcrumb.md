# Breadcrumb()

```ts
function Breadcrumb(): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/header.tsx:90](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/header.tsx#L90)

面包屑：当前页在菜单中的路径。

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

面包屑元素；偏好关闭、只有一级且要求隐藏、或没有匹配时为空。
