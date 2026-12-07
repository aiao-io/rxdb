# RxDBBackupErrorDetails

Defined in: [rxio/src/backup/backup-error.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-error.ts#L47)

备份错误的结构化细节。

## Properties

### actual? \{#actual\}

```ts
readonly actual?: unknown;
```

Defined in: [rxio/src/backup/backup-error.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-error.ts#L53)

归档或现场的实际值。

---

### expected? \{#expected\}

```ts
readonly expected?: unknown;
```

Defined in: [rxio/src/backup/backup-error.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-error.ts#L51)

目标期望的值。

---

### field? \{#field\}

```ts
readonly field?: string;
```

Defined in: [rxio/src/backup/backup-error.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-error.ts#L49)

出问题的元数据字段或格式位置，例如 `rxdb.systemSchemaVersion`、`sha256`。
