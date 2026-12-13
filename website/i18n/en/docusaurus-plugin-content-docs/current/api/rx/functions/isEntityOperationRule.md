# isEntityOperationRule()

```ts
function isEntityOperationRule(value): value is EntityOperationRule;
```

Defined in: [rx/src/entity/entity-permissions.ts:60](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-permissions.ts#L60)

权限值是不是规则形式（US-029）

## Parameters

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `value`   | `unknown` | 权限声明里的一个值 |

## Returns

`value is EntityOperationRule`

是带字符串 `requires` 的普通对象时为 `true`；`'both'` / `'system'` 为 `false`

## Remarks

只认形状，不认内容：空串、未知键由注册期校验报出来，判定期拿到的都是已经校验过的元数据。
