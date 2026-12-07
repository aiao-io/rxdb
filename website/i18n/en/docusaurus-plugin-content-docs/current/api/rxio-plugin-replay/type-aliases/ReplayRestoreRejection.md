# ReplayRestoreRejection

```ts
type ReplayRestoreRejection = 'conflict' | 'dirty_working_tree' | 'incompatible_schema' | 'unreachable_target';
```

Defined in: [rxio-plugin-replay/src/types.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/types.ts#L7)

`restoreToCommit()` 被拒的四种原因（与工作树 `restore()` 的 `reason` 同值）。
