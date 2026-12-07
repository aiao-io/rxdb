# ReplayerCommitRestoreEvent

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L25)

点 commit 标记恢复的结果；`restoreToCommit()` 抛错时 `reason` 为 `'error'`。

## Properties

### marker \{#marker\}

```ts
readonly marker: ReplayCommitMarker;
```

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L26)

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

Defined in: [rxio-plugin-replay/src/replayer/mount-replayer.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/replayer/mount-replayer.ts#L27)
