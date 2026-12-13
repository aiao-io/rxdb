# AiaoRxBackupErrorDetails

Defined in: [packages/rx/src/backup/backup-error.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-error.ts#L47)

备份错误的结构化细节。

## Properties

### actual? \{#actual\}

```ts
readonly actual?: unknown;
```

Defined in: [packages/rx/src/backup/backup-error.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-error.ts#L53)

归档或现场的实际值。

---

### expected? \{#expected\}

```ts
readonly expected?: unknown;
```

Defined in: [packages/rx/src/backup/backup-error.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-error.ts#L51)

目标期望的值。

---

### field? \{#field\}

```ts
readonly field?: string;
```

Defined in: [packages/rx/src/backup/backup-error.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-error.ts#L49)

出问题的元数据字段或格式位置，例如 `rx.systemSchemaVersion`、`sha256`。
