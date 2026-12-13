# landingRoute()

```ts
function landingRoute<T>(node): string | undefined;
```

Defined in: [rx-admin/src/layout/menu.ts:106](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/layout/menu.ts#L106)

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
