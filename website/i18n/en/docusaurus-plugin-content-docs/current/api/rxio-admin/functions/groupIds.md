# groupIds()

```ts
function groupIds<T>(nodes): string[];
```

Defined in: [layout/menu.ts:158](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/layout/menu.ts#L158)

菜单里的全部分组（有子项的节点）id，含嵌套分组，先序。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                       | Description |
| --------- | -------------------------------------------------------------------------- | ----------- |
| `nodes`   | readonly [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt;[] | 菜单树。    |

## Returns

`string`[]

分组 id。
