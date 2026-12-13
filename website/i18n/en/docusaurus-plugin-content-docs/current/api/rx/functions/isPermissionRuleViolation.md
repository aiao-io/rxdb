# isPermissionRuleViolation()

```ts
function isPermissionRuleViolation(violation): violation is PermissionRuleViolation;
```

Defined in: [rx/src/entity/entity-permissions.ts:163](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-permissions.ts#L163)

违规是不是规则形式的

## Parameters

| Parameter   | Type                                                               | Description                                                                                      |
| ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `violation` | [`PermissionViolation`](/api/rx/interfaces/PermissionViolation.md) | [PermissionDeniedError.violations](/api/rx/classes/PermissionDeniedError.md#violations) 里的一项 |

## Returns

`violation is PermissionRuleViolation`
