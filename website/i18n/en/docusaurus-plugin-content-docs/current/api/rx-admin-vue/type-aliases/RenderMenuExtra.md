# RenderMenuExtra

```ts
type RenderMenuExtra = (props) => unknown;
```

Defined in: [rx-admin-vue/src/types.ts:28](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-vue/src/types.ts#L28)

菜单项右侧附加内容（徽标、计数）的作用域插槽签名，对应 React 的 `renderMenuExtra`。
在 [AdminLayout](/api/rx-admin-vue/variables/AdminShellProvider.md) / [Sidebar](/api/rx-admin-vue/variables/AdminShellProvider.md) 上插槽名是 `menu-extra`，在 [MenuTree](/api/rx-admin-vue/variables/AdminShellProvider.md) 上是 `extra`。

## Parameters

| Parameter    | Type                                                                                 |
| ------------ | ------------------------------------------------------------------------------------ |
| `props`      | \{ `node`: [`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`Component`&gt;; \} |
| `props.node` | [`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`Component`&gt;                |

## Returns

`unknown`
