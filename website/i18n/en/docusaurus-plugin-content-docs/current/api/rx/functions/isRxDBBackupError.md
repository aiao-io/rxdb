# isRxDBBackupError()

```ts
function isRxDBBackupError(error, code?): error is RxDBBackupError;
```

Defined in: [rx/src/backup/backup-error.ts:95](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-error.ts#L95)

判断一个值是否为指定 code 的 [RxDBBackupError](/api/rx/classes/RxDBBackupError.md)。

## Parameters

| Parameter | Type                                                                 | Description                  |
| --------- | -------------------------------------------------------------------- | ---------------------------- |
| `error`   | `unknown`                                                            | 任意捕获值                   |
| `code?`   | [`RxDBBackupErrorCode`](/api/rx/type-aliases/RxDBBackupErrorCode.md) | 期望的分类；省略时只判断类型 |

## Returns

`error is RxDBBackupError`

类型守卫
