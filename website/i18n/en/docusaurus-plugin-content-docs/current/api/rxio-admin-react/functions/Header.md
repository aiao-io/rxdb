# Header()

```ts
function Header(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/header.tsx:147](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/header.tsx#L147)

顶栏：菜单开关、品牌（顶栏布局时）、水平菜单、面包屑与部件。

## Parameters

| Parameter | Type                                                             | Description    |
| --------- | ---------------------------------------------------------------- | -------------- |
| `props`   | [`HeaderProps`](/api/rxio-admin-react/interfaces/HeaderProps.md) | 菜单与扩展槽。 |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

顶栏元素；内容最大化时为空。
