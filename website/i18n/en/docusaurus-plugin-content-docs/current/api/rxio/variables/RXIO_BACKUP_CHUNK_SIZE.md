# RXIO_BACKUP_CHUNK_SIZE

```ts
const RXIO_BACKUP_CHUNK_SIZE: number;
```

Defined in: [rxio/src/backup/backup-archive.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-archive.ts#L13)

单个数据帧的最大载荷（64 KiB）。

## Remarks

写入方把任意大小的输入切成不超过它的帧，读取方拒绝更大的帧——这是两端内存上界的来源：
无论数据库多大，编解码层同时持有的数据不超过一帧加上输入流自身的一个 chunk。
