# getEntityColumnName()

```ts
function getEntityColumnName(metadata, field): string | undefined;
```

Defined in: [packages/rx/src/entity/entity-field.utils.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-field.utils.ts#L72)

将实体属性名或关系 ID 名转换为数据库列名。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `field`    | `string`                                                   |

## Returns

`string` \| `undefined`
