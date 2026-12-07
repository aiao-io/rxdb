# RxDBBackupQueueOptions

Defined in: [rxio/src/backup/backup-queue.ts:5](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-queue.ts#L5)

[runRxDBBackupWhenQueued](/api/rxio/functions/runRxDBBackupWhenQueued.md) 的选项。

## Properties

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [rxio/src/backup/backup-queue.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-queue.ts#L11)

错误信息里的操作名，例如 `PGlite backup`。

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rxio/src/backup/backup-queue.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-queue.ts#L7)

取消信号：只在排队期间生效。

---

### timeoutMs \{#timeoutms\}

```ts
readonly timeoutMs: number;
```

Defined in: [rxio/src/backup/backup-queue.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-queue.ts#L9)

排队时限（毫秒），超时报 `lock_timeout`。
