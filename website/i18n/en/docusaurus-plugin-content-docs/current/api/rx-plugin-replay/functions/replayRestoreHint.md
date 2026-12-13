# replayRestoreHint()

```ts
function replayRestoreHint(reason): string;
```

Defined in: [rx-plugin-replay/src/restore.ts:27](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/restore.ts#L27)

`restoreToCommit()` 被拒时给用户看的一句英文提示（`git show 2e820521:specs/005-us-909-session-replay/research.md` D8）。

## Parameters

| Parameter | Type                                                                                     | Description                       |
| --------- | ---------------------------------------------------------------------------------------- | --------------------------------- |
| `reason`  | [`ReplayRestoreRejection`](/api/rx-plugin-replay/type-aliases/ReplayRestoreRejection.md) | `ReplayRestoreResult` 的 `reason` |

## Returns

`string`
