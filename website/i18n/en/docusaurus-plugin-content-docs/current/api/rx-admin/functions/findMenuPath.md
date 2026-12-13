# findMenuPath()

```ts
function findMenuPath<T>(nodes, url): MenuNode<T>[];
```

Defined in: [packages/rx-admin/src/layout/menu.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/menu.ts#L83)

找到地址所在的菜单路径（从根到叶）。路由与别名（[MenuNode.aliases](/api/rx-admin/interfaces/MenuNode.md#aliases)）里最长的前缀优先，同一精度取更深节点；根路径 `/` 只精确匹配。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                     | Description |
| --------- | ------------------------------------------------------------------------ | ----------- |
| `nodes`   | readonly [`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`T`&gt;[] | 菜单树。    |
| `url`     | `string`                                                                 | 当前地址。  |

## Returns

[`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`T`&gt;[]

路径；没有匹配返回空数组。
