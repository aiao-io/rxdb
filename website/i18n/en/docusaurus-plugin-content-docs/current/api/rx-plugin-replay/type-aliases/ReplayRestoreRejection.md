# ReplayRestoreRejection

```ts
type ReplayRestoreRejection = 
  | "conflict"
  | "dirty_working_tree"
  | "incompatible_schema"
  | "unreachable_target";
```

Defined in: [rx-plugin-replay/src/types.ts:7](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/types.ts#L7)

`restoreToCommit()` 被拒的四种原因（与工作树 `restore()` 的 `reason` 同值）。
