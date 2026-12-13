# REPLAY_MARKER_TAGS

```ts
const REPLAY_MARKER_TAGS: object;
```

Defined in: [packages/rx-plugin-replay/src/markers.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/markers.ts#L14)

本插件写进录像的三种标记 tag。

## Type Declaration

### commit \{#commit\}

```ts
readonly commit: "rxdb-replay:commit" = 'rxdb-replay:commit';
```

录制中工作树写入了一个新 commit。

### gap \{#gap\}

```ts
readonly gap: "rxdb-replay:gap" = 'rxdb-replay:gap';
```

刷新续录时只拿到最小暂存，刷新前最后一段事件丢了。

### truncated \{#truncated\}

```ts
readonly truncated: "rxdb-replay:truncated" = 'rxdb-replay:truncated';
```

会话因超限停止；之后不再有事件。
