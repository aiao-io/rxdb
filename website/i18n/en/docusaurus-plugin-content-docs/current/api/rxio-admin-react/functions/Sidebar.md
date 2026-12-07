# Sidebar()

```ts
function Sidebar(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/sidebar.tsx:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/sidebar.tsx#L121)

侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。

## Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `props`   | [`SidebarProps`](/api/rxio-admin-react/interfaces/SidebarProps.md) | 菜单与品牌。 |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

侧栏元素；布局不需要侧栏时为空。
