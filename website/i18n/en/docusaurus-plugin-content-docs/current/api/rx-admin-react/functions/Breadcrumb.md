# Breadcrumb()

```ts
function Breadcrumb(): 
  | ReactElement<unknown, string | JSXElementConstructor<any>>
  | null;
```

Defined in: [rx-admin-react/src/layout/header.tsx:90](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin-react/src/layout/header.tsx#L90)

面包屑：当前页在菜单中的路径。

## Returns

  \| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
  \| `null`

面包屑元素；偏好关闭、只有一级且要求隐藏、或没有匹配时为空。
