# Sidebar()

```ts
function Sidebar(props): ReactElement<unknown, string | JSXElementConstructor<any>> | null;
```

Defined in: [packages/rx-admin-react/src/layout/sidebar.tsx:126](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-react/src/layout/sidebar.tsx#L126)

侧栏：品牌、菜单树、折叠按钮、宽度拖拽；折叠时可悬停展开，移动端是抽屉。

## Parameters

| Parameter | Type                                                             | Description  |
| --------- | ---------------------------------------------------------------- | ------------ |
| `props`   | [`SidebarProps`](/api/rx-admin-react/interfaces/SidebarProps.md) | 菜单与品牌。 |

## Returns

\| `ReactElement`&lt;`unknown`, `string` \| `JSXElementConstructor`&lt;`any`&gt;&gt;
\| `null`

侧栏元素；布局不需要侧栏时为空。
