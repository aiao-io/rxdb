# isAiaoRxBackupError()

```ts
function isAiaoRxBackupError(error, code?): error is AiaoRxBackupError;
```

Defined in: [packages/rx/src/backup/backup-error.ts:95](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-error.ts#L95)

判断一个值是否为指定 code 的 [AiaoRxBackupError](/api/rx/classes/AiaoRxBackupError.md)。

## Parameters

| Parameter | Type                                                                     | Description                  |
| --------- | ------------------------------------------------------------------------ | ---------------------------- |
| `error`   | `unknown`                                                                | 任意捕获值                   |
| `code?`   | [`AiaoRxBackupErrorCode`](/api/rx/type-aliases/AiaoRxBackupErrorCode.md) | 期望的分类；省略时只判断类型 |

## Returns

`error is AiaoRxBackupError`

类型守卫
