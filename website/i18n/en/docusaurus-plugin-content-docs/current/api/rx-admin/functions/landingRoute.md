# landingRoute()

```ts
function landingRoute<T>(node): string | undefined;
```

Defined in: [packages/rx-admin/src/layout/menu.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/menu.ts#L124)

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
