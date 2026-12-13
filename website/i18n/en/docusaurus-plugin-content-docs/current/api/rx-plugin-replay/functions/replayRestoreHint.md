# replayRestoreHint()

```ts
function replayRestoreHint(reason): string;
```

Defined in: [packages/rx-plugin-replay/src/restore.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/restore.ts#L28)

`restoreToCommit()` 被拒时给用户看的一句英文提示（`git show 2e820521:specs/005-us-909-session-replay/research.md` D8）。

## Parameters

| Parameter | Type                                                                                     | Description                       |
| --------- | ---------------------------------------------------------------------------------------- | --------------------------------- |
| `reason`  | [`ReplayRestoreRejection`](/api/rx-plugin-replay/type-aliases/ReplayRestoreRejection.md) | `ReplayRestoreResult` 的 `reason` |

## Returns

`string`
