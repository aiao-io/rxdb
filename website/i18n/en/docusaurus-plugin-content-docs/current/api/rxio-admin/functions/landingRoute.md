# landingRoute()

```ts
function landingRoute<T>(node): string | undefined;
```

Defined in: [layout/menu.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/menu.ts#L106)

节点的落地路由：自身路由，否则第一个后代的路由。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                            | Description |
| --------- | --------------------------------------------------------------- | ----------- |
| `node`    | [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt; | 菜单节点。  |

## Returns

`string` \| `undefined`

路由；整棵子树都没有路由时为 `undefined`。
