# replayRestoreHint

```ts
const replayRestoreHint: (reason) => string;
```

Defined in: [rxio-plugin-replay/dist/restore.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-replay/dist/restore.d.ts#L15)

`restoreToCommit()` 被拒时给用户看的一句英文提示（`git show 2e820521:specs/005-us-909-session-replay/research.md` D8）。

## Parameters

| Parameter | Type                                                                                       | Description                       |
| --------- | ------------------------------------------------------------------------------------------ | --------------------------------- |
| `reason`  | [`ReplayRestoreRejection`](/api/rxio-plugin-replay/type-aliases/ReplayRestoreRejection.md) | `ReplayRestoreResult` 的 `reason` |

## Returns

`string`
