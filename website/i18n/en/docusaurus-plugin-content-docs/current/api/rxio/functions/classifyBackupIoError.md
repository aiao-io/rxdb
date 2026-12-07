# classifyBackupIoError()

```ts
function classifyBackupIoError(error, message): RxDBBackupError;
```

Defined in: [rxio/src/backup/backup-archive.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-archive.ts#L103)

把流 / 存储抛出的原始异常映射到稳定分类；已分类的原样返回。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `error`   | `unknown` | 原始异常    |
| `message` | `string`  | 人读说明    |

## Returns

[`RxDBBackupError`](/api/rxio/classes/RxDBBackupError.md)

分类后的错误

## Remarks

空间不足 → `storage_full`，其余 → `io_error`（原始异常挂在 `cause` 上）。空间不足认两种形态：

- 浏览器存储的 `QuotaExceededError`：按 `name` 判别而不是 `instanceof DOMException`，
  Worker / Comlink 转发的异常跨 realm 后只剩 `name`；
- Node 文件流（如 `Writable.toWeb(createWriteStream(...))`）的 `code` 为 `ENOSPC` / `EDQUOT`。

错误经 Electron IPC 或 Tauri 命令转发时 `code` 会丢，跨进程的输出流应以
`new DOMException(message, 'QuotaExceededError')` 报空间不足。
adapter 在自己的存储读写点复用它，保证同一种失败在所有 adapter 上落到同一个 code。
