# findActiveRoot()

```ts
function findActiveRoot<T>(nodes, url): MenuNode<T> | undefined;
```

Defined in: [layout/menu.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/menu.ts#L97)

当前地址所属的一级节点。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                       | Description |
| --------- | -------------------------------------------------------------------------- | ----------- |
| `nodes`   | readonly [`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt;[] | 菜单树。    |
| `url`     | `string`                                                                   | 当前地址。  |

## Returns

[`MenuNode`](/api/rxio-admin/interfaces/MenuNode.md)&lt;`T`&gt; \| `undefined`

一级节点；没有匹配返回 `undefined`。
