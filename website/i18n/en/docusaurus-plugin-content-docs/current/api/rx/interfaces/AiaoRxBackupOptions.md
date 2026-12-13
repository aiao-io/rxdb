# AiaoRxBackupOptions

Defined in: [packages/rx/src/backup/backup.interface.ts:132](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L132)

备份选项。

## Properties

### lockTimeoutMs? \{#locktimeoutms\}

```ts
readonly lockTimeoutMs?: number;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:143](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L143)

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

Defined in: [packages/rx/src/backup/backup.interface.ts:134](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L134)

在成功提交边界之前取消；之后的取消不回退已完成的备份。
