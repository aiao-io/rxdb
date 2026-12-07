# flattenMenu()

```ts
function flattenMenu<T>(nodes): MenuNode<T>[];
```

Defined in: [layout/menu.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/menu.ts#L77)

展开成带路由的节点列表（先序）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                       | Description |
| --------- | -------------------------------------------------------------------------- | ----------- |
| `nodes`   | readonly [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt;[] | 菜单树。    |

## Returns

[`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt;[]

有 `route` 的节点。
