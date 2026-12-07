# ReplayerCommitRestoreEvent

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L16)

点 commit 标记恢复的结果；`restoreToCommit()` 抛错时 `reason` 为 `'error'`。

## Properties

### marker \{#marker\}

```ts
readonly marker: ReplayCommitMarker;
```

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L17)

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

Defined in: [rxio-plugin-replay/dist/replayer/mount-replayer.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-replay/dist/replayer/mount-replayer.d.ts#L18)
