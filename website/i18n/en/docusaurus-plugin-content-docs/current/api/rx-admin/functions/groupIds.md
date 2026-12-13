# groupIds()

```ts
function groupIds<T>(nodes): string[];
```

Defined in: [rx-admin/src/layout/menu.ts:158](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/layout/menu.ts#L158)

菜单里的全部分组（有子项的节点）id，含嵌套分组，先序。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                     | Description |
| --------- | ------------------------------------------------------------------------ | ----------- |
| `nodes`   | readonly [`MenuNode`](/api/rx-admin/interfaces/MenuNode.md)&lt;`T`&gt;[] | 菜单树。    |

## Returns

`string`[]

分组 id。
