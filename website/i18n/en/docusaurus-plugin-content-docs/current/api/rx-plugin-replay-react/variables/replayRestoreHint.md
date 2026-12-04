# replayRestoreHint

```ts
const replayRestoreHint: (reason) => string;
```

Defined in: [rx-plugin-replay/dist/restore.d.ts:15](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-plugin-replay/dist/restore.d.ts#L15)

`restoreToCommit()` 被拒时给用户看的一句英文提示（`git show 2e820521:specs/005-us-909-session-replay/research.md` D8）。

## Parameters

| Parameter | Type                                                                                     | Description                       |
| --------- | ---------------------------------------------------------------------------------------- | --------------------------------- |
| `reason`  | [`ReplayRestoreRejection`](/api/rx-plugin-replay/type-aliases/ReplayRestoreRejection.md) | `ReplayRestoreResult` 的 `reason` |

## Returns

`string`
