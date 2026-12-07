# Breadcrumb()

```ts
function Breadcrumb(): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/header.tsx:90](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/header.tsx#L90)

面包屑：当前页在菜单中的路径。

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

面包屑元素；偏好关闭、只有一级且要求隐藏、或没有匹配时为空。
