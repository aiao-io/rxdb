# RxDBBackupTrailer

Defined in: [rxio/src/backup/backup.interface.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L97)

归档结束标记里的汇总。

## Extended by

- [`RxDBBackupResult`](/api/rxio/interfaces/RxDBBackupResult.md)
- [`RxDBRestoreResult`](/api/rxio/interfaces/RxDBRestoreResult.md)

## Properties

### bytes \{#bytes\}

```ts
readonly bytes: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L101)

文件数据总字节数。

---

### entries \{#entries\}

```ts
readonly entries: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L99)

条目数（文件 + 目录）。

---

### sha256 \{#sha256\}

```ts
readonly sha256: string;
```

Defined in: [rxio/src/backup/backup.interface.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L103)

结束标记之前全部归档字节的 SHA-256。
