# landingRoute()

```ts
function landingRoute<T>(node): string | undefined;
```

Defined in: [rx-admin/src/layout/menu.ts:106](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L106)

节点的落地路由：自身路由，否则第一个后代的路由。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                          | Description |
| --------- | ------------------------------------------------------------- | ----------- |
| `node`    | [`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`T`&gt; | 菜单节点。  |

## Returns

`string` \| `undefined`

路由；整棵子树都没有路由时为 `undefined`。
