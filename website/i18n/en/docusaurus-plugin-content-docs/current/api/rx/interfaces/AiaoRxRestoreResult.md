# AiaoRxRestoreResult

Defined in: [packages/rx/src/backup/backup.interface.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L124)

恢复成功的结果。

## Extends

- [`AiaoRxBackupTrailer`](/api/rx/interfaces/AiaoRxBackupTrailer.md)

## Extended by

- [`PGliteRestoreResult`](/api/rx-adapter-pglite/interfaces/PGliteRestoreResult.md)

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:104](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L104)

文件数据总字节数。

#### Inherited from

[`AiaoRxBackupTrailer`](/api/rx/interfaces/AiaoRxBackupTrailer.md).[`bytes`](/api/rx/interfaces/AiaoRxBackupTrailer.md#bytes)

---

### entries \{#entries\}

```ts
readonly entries: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L102)

条目数（文件 + 目录）。

#### Inherited from

[`AiaoRxBackupTrailer`](/api/rx/interfaces/AiaoRxBackupTrailer.md).[`entries`](/api/rx/interfaces/AiaoRxBackupTrailer.md#entries)

---

### manifest \{#manifest\}

```ts
readonly manifest: AiaoRxBackupManifest;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:125](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L125)

---

### scope \{#scope\}

```ts
readonly scope: AiaoRxBackupScope;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:126](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L126)

---

### sha256 \{#sha256\}

```ts
readonly sha256: string;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:106](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L106)

结束标记之前全部归档字节的 SHA-256。

#### Inherited from

[`AiaoRxBackupTrailer`](/api/rx/interfaces/AiaoRxBackupTrailer.md).[`sha256`](/api/rx/interfaces/AiaoRxBackupTrailer.md#sha256)
