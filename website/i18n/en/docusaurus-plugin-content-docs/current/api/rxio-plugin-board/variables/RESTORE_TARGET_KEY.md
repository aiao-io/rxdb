# RESTORE_TARGET_KEY

```ts
const RESTORE_TARGET_KEY: 'rxdb-board-restore-target' = 'rxdb-board-restore-target';
```

Defined in: [rxio-plugin-board/src/board-storage.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/board-storage.ts#L23)

本次恢复目标库名记录键（localStorage）：中断后重开只清理这一份存储，清理失败时留着供下次重试。
