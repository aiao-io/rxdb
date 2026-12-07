# isPermissionRuleViolation()

```ts
function isPermissionRuleViolation(violation): violation is PermissionRuleViolation;
```

Defined in: [rxio/src/entity/entity-permissions.ts:163](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L163)

违规是不是规则形式的

## Parameters

| Parameter   | Type                                                                 | Description                                                                                        |
| ----------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `violation` | [`PermissionViolation`](/api/rxio/interfaces/PermissionViolation.md) | [PermissionDeniedError.violations](/api/rxio/classes/PermissionDeniedError.md#violations) 里的一项 |

## Returns

`violation is PermissionRuleViolation`
