# isPermissionRuleViolation()

```ts
function isPermissionRuleViolation(violation): violation is PermissionRuleViolation;
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:212](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L212)

违规是不是规则形式的

## Parameters

| Parameter   | Type                                                               | Description                                                                                      |
| ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `violation` | [`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md) | [PermissionDeniedError.violations](/api/rx/classes/PermissionDeniedError.md#violations) 里的一项 |

## Returns

`violation is PermissionRuleViolation`
