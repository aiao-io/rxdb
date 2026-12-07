# Sidebar()

```ts
function Sidebar(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [layout/sidebar.tsx:121](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/sidebar.tsx#L121)

侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。

## Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `props`   | [`SidebarProps`](/api/rxio-admin-react/interfaces/SidebarProps.md) | 菜单与品牌。 |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

侧栏元素；布局不需要侧栏时为空。
