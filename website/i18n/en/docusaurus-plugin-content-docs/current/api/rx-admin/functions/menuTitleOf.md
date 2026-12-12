# menuTitleOf()

```ts
function menuTitleOf<T>(nodes, url): string | undefined;
```

Defined in: [rx-admin/src/layout/menu.ts:87](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L87)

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
