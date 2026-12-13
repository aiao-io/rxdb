# AiaoRxBackupTrailer

Defined in: [packages/rx/src/backup/backup.interface.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L100)

归档结束标记里的汇总。

## Extended by

- [`AiaoRxBackupResult`](/api/rx/interfaces/AiaoRxBackupResult.md)
- [`AiaoRxRestoreResult`](/api/rx/interfaces/AiaoRxRestoreResult.md)

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L104)

文件数据总字节数。

---

### entries \{#entries\}

```ts
readonly entries: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L102)

条目数（文件 + 目录）。

---

### sha256 \{#sha256\}

```ts
readonly sha256: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:106](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L106)

结束标记之前全部归档字节的 SHA-256。
