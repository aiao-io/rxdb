# RxDBBackupQueueOptions

Defined in: [rx/src/backup/backup-queue.ts:5](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-queue.ts#L5)

[runRxDBBackupWhenQueued](/api/rx/functions/runRxDBBackupWhenQueued.md) 的选项。

## Properties

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [rx/src/backup/backup-queue.ts:11](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-queue.ts#L11)

错误信息里的操作名，例如 `PGlite backup`。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rx/src/backup/backup-queue.ts:7](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-queue.ts#L7)

取消信号：只在排队期间生效。

---

### timeoutMs \{#timeoutms\}

```ts
readonly timeoutMs: number;
```

Defined in: [rx/src/backup/backup-queue.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-queue.ts#L9)

排队时限（毫秒），超时报 `lock_timeout`。
