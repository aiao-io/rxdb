# activeGroupIds()

```ts
function activeGroupIds<T>(nodes, url): string[];
```

Defined in: [layout/menu.ts:144](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/menu.ts#L144)

当前地址所在的分组 id，用于初始展开侧栏。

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

`string`[]

路径上除叶子外的节点 id。
