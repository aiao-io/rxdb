# SWITCH_BRANCH_COMMIT

```ts
const SWITCH_BRANCH_COMMIT: "SWITCH_BRANCH_COMMIT";
```

Defined in: [rx/src/rx-events.ts:75](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-events.ts#L75)

分支切换已提交

## Remarks

收到它才意味着 `activated` 与全部变更日志触发器都已指向新分支。
此后落盘的写才会被标到新分支上。
