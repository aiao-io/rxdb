# RxDBRestoreResult

Defined in: [rxio/src/backup/backup.interface.ts:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L121)

恢复成功的结果。

## Extends

- [`RxDBBackupTrailer`](/api/rxio/interfaces/RxDBBackupTrailer.md)

## Extended by

- [`PGliteRestoreResult`](/api/rxio-adapter-pglite/interfaces/PGliteRestoreResult.md)

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L101)

文件数据总字节数。

#### Inherited from

[`RxDBBackupTrailer`](/api/rxio/interfaces/RxDBBackupTrailer.md).[`bytes`](/api/rxio/interfaces/RxDBBackupTrailer.md#bytes)

---

### entries \{#entries\}

```ts
readonly entries: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L99)

条目数（文件 + 目录）。

#### Inherited from

[`RxDBBackupTrailer`](/api/rxio/interfaces/RxDBBackupTrailer.md).[`entries`](/api/rxio/interfaces/RxDBBackupTrailer.md#entries)

---

### manifest \{#manifest\}

```ts
readonly manifest: RxDBBackupManifest;
```

Defined in: [rxio/src/backup/backup.interface.ts:122](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L122)

---

### scope \{#scope\}

```ts
readonly scope: RxDBBackupScope;
```

Defined in: [rxio/src/backup/backup.interface.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L123)

---

### sha256 \{#sha256\}

```ts
readonly sha256: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L103)

结束标记之前全部归档字节的 SHA-256。

#### Inherited from

[`RxDBBackupTrailer`](/api/rxio/interfaces/RxDBBackupTrailer.md).[`sha256`](/api/rxio/interfaces/RxDBBackupTrailer.md#sha256)
