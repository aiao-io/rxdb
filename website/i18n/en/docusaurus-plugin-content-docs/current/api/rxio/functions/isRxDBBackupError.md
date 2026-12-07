# isRxDBBackupError()

```ts
function isRxDBBackupError(error, code?): error is RxDBBackupError;
```

Defined in: [rxio/src/backup/backup-error.ts:95](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-error.ts#L95)

判断一个值是否为指定 code 的 [RxDBBackupError](/api/rxio/classes/RxDBBackupError.md)。

## Parameters

| Parameter | Type                                                                   | Description                  |
| --------- | ---------------------------------------------------------------------- | ---------------------------- |
| `error`   | `unknown`                                                              | 任意捕获值                   |
| `code?`   | [`RxDBBackupErrorCode`](/api/rxio/type-aliases/RxDBBackupErrorCode.md) | 期望的分类；省略时只判断类型 |

## Returns

`error is RxDBBackupError`

类型守卫
