# findMenuPath()

```ts
function findMenuPath<T>(nodes, url): MenuNode<T>[];
```

Defined in: [rx-admin/src/layout/menu.ts:65](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/layout/menu.ts#L65)

找到地址所在的菜单路径（从根到叶）。最长路由前缀优先，同一路由取更深节点；根路径 `/` 只精确匹配。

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
