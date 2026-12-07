# assertEntityOperationAllowed()

```ts
function assertEntityOperationAllowed(EntityType, operation): void;
```

Defined in: [rxio/src/entity/entity-permissions.ts:245](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L245)

单条公开写入口的判定

## Parameters

| Parameter    | Type                                                           | Description  |
| ------------ | -------------------------------------------------------------- | ------------ |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)           | 被写的实体类 |
| `operation`  | [`EntityOperation`](/api/rxio/type-aliases/EntityOperation.md) | 写操作       |

## Returns

`void`

## Throws

[PermissionDeniedError](/api/rxio/classes/PermissionDeniedError.md) 该操作只许系统写，清单恰一项
