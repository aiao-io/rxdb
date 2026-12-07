# getEntityColumnName()

```ts
function getEntityColumnName(metadata, field): string | undefined;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L72)

将实体属性名或关系 ID 名转换为数据库列名。

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |
| `field`    | `string`                                                     |

## Returns

`string` \| `undefined`
