# parseReplayMarker()

```ts
function parseReplayMarker(event): ReplayMarker | null;
```

Defined in: [packages/rx-plugin-replay/src/markers.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/markers.ts#L65)

把一条 rrweb 事件解析成本插件的标记。

## Parameters

| Parameter | Type            |
| --------- | --------------- |
| `event`   | `eventWithTime` |

## Returns

[`ReplayMarker`](/api/rx-plugin-replay/type-aliases/ReplayMarker.md) \| `null`

不是 Custom 事件、或 tag 不是本插件的三种之一 → `null`

## Throws

[AiaoRxReplayError](/api/rx-plugin-replay/classes/AiaoRxReplayError.md) `invalid_marker`：tag 是本插件的，但 payload 形状不对
