# RX_BACKUP_CHUNK_SIZE

```ts
const RX_BACKUP_CHUNK_SIZE: number;
```

Defined in: [rx/src/backup/backup-archive.ts:13](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-archive.ts#L13)

单个数据帧的最大载荷（64 KiB）。

## Remarks

写入方把任意大小的输入切成不超过它的帧，读取方拒绝更大的帧——这是两端内存上界的来源：
无论数据库多大，编解码层同时持有的数据不超过一帧加上输入流自身的一个 chunk。
