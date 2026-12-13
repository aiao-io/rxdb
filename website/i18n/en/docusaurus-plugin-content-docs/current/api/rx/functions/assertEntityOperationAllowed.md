# assertEntityOperationAllowed()

```ts
function assertEntityOperationAllowed(EntityType, operation): void;
```

Defined in: [rx/src/entity/entity-permissions.ts:245](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-permissions.ts#L245)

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
