# assertOptionalNonNegativeSafeInteger()

```ts
function assertOptionalNonNegativeSafeInteger(value, errorMessage): number | undefined;
```

Defined in: [rxio/src/repository/number-validation.utils.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/number-validation.utils.ts#L11)

校验可选的非负安全整数，不赋予缺省值任何领域语义。

## Parameters

| Parameter      | Type                    | Description              |
| -------------- | ----------------------- | ------------------------ |
| `value`        | `number` \| `undefined` | 待校验的值               |
| `errorMessage` | `string`                | 校验失败时使用的错误信息 |

## Returns

`number` \| `undefined`

原值，包括 `undefined`

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 当提供的值不是非负安全整数
