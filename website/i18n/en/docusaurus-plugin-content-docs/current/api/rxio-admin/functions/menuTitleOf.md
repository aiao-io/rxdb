# menuTitleOf()

```ts
function menuTitleOf<T>(nodes, url): string | undefined;
```

Defined in: [layout/menu.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/layout/menu.ts#L87)

当前地址对应的菜单标题。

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

`string` \| `undefined`

叶子节点标题；没有匹配返回 `undefined`。
