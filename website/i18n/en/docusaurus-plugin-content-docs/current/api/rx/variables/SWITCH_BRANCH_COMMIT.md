# SWITCH_BRANCH_COMMIT

```ts
const SWITCH_BRANCH_COMMIT: 'SWITCH_BRANCH_COMMIT';
```

Defined in: [packages/rx/src/rx-events.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L75)

分支切换已提交

## Remarks

收到它才意味着 `activated` 与全部变更日志触发器都已指向新分支。
此后落盘的写才会被标到新分支上。
