# AiaoRxBackupQueueOptions

Defined in: [packages/rx/src/backup/backup-queue.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-queue.ts#L5)

[runAiaoRxBackupWhenQueued](/api/rx/functions/runAiaoRxBackupWhenQueued.md) 的选项。

## Properties

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [packages/rx/src/backup/backup-queue.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-queue.ts#L11)

错误信息里的操作名，例如 `PGlite backup`。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [packages/rx/src/backup/backup-queue.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-queue.ts#L7)

取消信号：只在排队期间生效。

---

### timeoutMs \{#timeoutms\}

```ts
readonly timeoutMs: number;
```

Defined in: [packages/rx/src/backup/backup-queue.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-queue.ts#L9)

排队时限（毫秒），超时报 `lock_timeout`。
