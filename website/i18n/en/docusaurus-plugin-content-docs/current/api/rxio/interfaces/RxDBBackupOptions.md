# RxDBBackupOptions

Defined in: [rxio/src/backup/backup.interface.ts:129](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L129)

备份选项。

## Properties

### lockTimeoutMs? \{#locktimeoutms\}

```ts
readonly lockTimeoutMs?: number;
```

Defined in: [rxio/src/backup/backup.interface.ts:140](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L140)

等待一致性锁的上限（毫秒），超时抛 `lock_timeout`。

#### Remarks

在同一 adapter 的事务回调里调用备份会等待自己，只能靠这个上限脱困。

#### Default Value

```ts
30000;
```

---

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rxio/src/backup/backup.interface.ts:131](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup.interface.ts#L131)

在成功提交边界之前取消；之后的取消不回退已完成的备份。
