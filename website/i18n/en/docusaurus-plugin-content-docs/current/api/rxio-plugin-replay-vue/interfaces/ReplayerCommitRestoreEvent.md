# ReplayerCommitRestoreEvent

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L16)

点 commit 标记恢复的结果；`restoreToCommit()` 抛错时 `reason` 为 `'error'`。

## Properties

### marker \{#marker\}

```ts
readonly marker: ReplayCommitMarker;
```

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L17)

---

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

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:18](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L18)
