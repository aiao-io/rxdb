# menuTitleOf()

```ts
function menuTitleOf<T>(nodes, url): string | undefined;
```

Defined in: [packages/rx-admin/src/layout/menu.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/layout/menu.ts#L105)

当前地址对应的菜单标题。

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

`string` \| `undefined`

叶子节点标题；没有匹配返回 `undefined`。
