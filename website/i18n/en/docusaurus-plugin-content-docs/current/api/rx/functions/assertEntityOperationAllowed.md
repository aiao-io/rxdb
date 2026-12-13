# assertEntityOperationAllowed()

```ts
function assertEntityOperationAllowed(EntityType, operation): void;
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:294](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L294)

单条公开写入口的判定

## Parameters

| Parameter    | Type                                                         | Description  |
| ------------ | ------------------------------------------------------------ | ------------ |
| `EntityType` | [`EntityType`](/api/rx/type-aliases/EntityType.md)           | 被写的实体类 |
| `operation`  | [`EntityOperation`](/api/rx/type-aliases/EntityOperation.md) | 写操作       |

## Returns

`void`

## Throws

[PermissionDeniedError](/api/rx/classes/PermissionDeniedError.md) 该操作只许系统写，清单恰一项
