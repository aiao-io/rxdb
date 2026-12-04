# PGliteRestoreResult

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:76](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L76)

PGlite 恢复结果。

## Extends

- [`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md)

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:94](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/backup/backup.interface.d.ts#L94)

文件数据总字节数。

#### Inherited from

[`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md).[`bytes`](/api/rx/interfaces/RxDBRestoreResult.md#bytes)

---

### database? \{#database\}

```ts
readonly database?: PGliteRestoredDatabase;
```

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:81](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L81)

内存目标恢复出来的数据库，交给 [PGliteClientOptions.restoredDatabase](/api/rx-adapter-pglite/interfaces/PGliteClientOptions.md#restoreddatabase) 领取；
IndexedDB 目标的数据已在存储里，此项为空。

---

### entries \{#entries\}

```ts
readonly entries: number;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:92](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/backup/backup.interface.d.ts#L92)

条目数（文件 + 目录）。

#### Inherited from

[`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md).[`entries`](/api/rx/interfaces/RxDBRestoreResult.md#entries)

---

### manifest \{#manifest\}

```ts
readonly manifest: RxDBBackupManifest;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:113](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/backup/backup.interface.d.ts#L113)

#### Inherited from

[`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md).[`manifest`](/api/rx/interfaces/RxDBRestoreResult.md#manifest)

---

### scope \{#scope\}

```ts
readonly scope: RxDBBackupScope;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:114](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/backup/backup.interface.d.ts#L114)

#### Inherited from

[`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md).[`scope`](/api/rx/interfaces/RxDBRestoreResult.md#scope)

---

### sha256 \{#sha256\}

```ts
readonly sha256: string;
```

Defined in: [rx/dist/backup/backup.interface.d.ts:96](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/dist/backup/backup.interface.d.ts#L96)

结束标记之前全部归档字节的 SHA-256。

#### Inherited from

[`RxDBRestoreResult`](/api/rx/interfaces/RxDBRestoreResult.md).[`sha256`](/api/rx/interfaces/RxDBRestoreResult.md#sha256)
