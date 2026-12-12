# ReplayerCommitRestoreEvent

Defined in: [rx-plugin-replay/src/replayer/mount-replayer.ts:25](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/replayer/mount-replayer.ts#L25)

点 commit 标记恢复的结果；`restoreToCommit()` 抛错时 `reason` 为 `'error'`。

## Properties

### marker \{#marker\}

```ts
readonly marker: ReplayCommitMarker;
```

Defined in: [rx-plugin-replay/src/replayer/mount-replayer.ts:26](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/replayer/mount-replayer.ts#L26)

***

### result \{#result\}

```ts
readonly result: 
  | ReplayRestoreResult
  | {
  error: Error;
  ok: false;
  reason: "error";
};
```

Defined in: [rx-plugin-replay/src/replayer/mount-replayer.ts:27](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/replayer/mount-replayer.ts#L27)
