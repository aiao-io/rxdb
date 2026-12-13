# findActiveRoot()

```ts
function findActiveRoot<T>(nodes, url): MenuNode<T> | undefined;
```

Defined in: [packages/rx-admin/src/layout/menu.ts:115](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/menu.ts#L115)

当前地址所属的一级节点。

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

[`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`T`&gt; \| `undefined`

一级节点；没有匹配返回 `undefined`。
