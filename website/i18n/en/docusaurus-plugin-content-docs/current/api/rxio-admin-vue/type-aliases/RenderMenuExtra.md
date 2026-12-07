# RenderMenuExtra

```ts
type RenderMenuExtra = (props) => unknown;
```

Defined in: [types.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L28)

菜单项右侧附加内容（徽标、计数）的作用域插槽签名，对应 React 的 `renderMenuExtra`。
在 [AdminLayout](/api/rxio-admin-vue/variables/AdminShellProvider.md) / [Sidebar](/api/rxio-admin-vue/variables/AdminShellProvider.md) 上插槽名是 `menu-extra`，在 [MenuTree](/api/rxio-admin-vue/variables/AdminShellProvider.md) 上是 `extra`。

## Parameters

| Parameter    | Type                                                                                   |
| ------------ | -------------------------------------------------------------------------------------- |
| `props`      | \{ `node`: [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`Component`&gt;; \} |
| `props.node` | [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`Component`&gt;                |

## Returns

`unknown`
