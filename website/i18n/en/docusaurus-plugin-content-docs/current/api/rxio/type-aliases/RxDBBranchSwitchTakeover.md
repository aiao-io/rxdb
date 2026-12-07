# RxDBBranchSwitchTakeover

```ts
type RxDBBranchSwitchTakeover = 'switched' | 'not_applicable';
```

Defined in: [rxio/src/rxio-plugin-system.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-plugin-system.ts#L181)

一次接管表态

## Remarks

做成两个字面量而不是 `boolean`：调用点上 `if (await c.takeOverBranchSwitch(ctx))` 读起来像
「能不能切」，而它答的是「这次切换还要不要我做」——两种读法在漏掉 `!` 那天给出相反的行为，
且都不报错。
