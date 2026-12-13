# ReplayMarker

```ts
type ReplayMarker = { [Tag in ReplayMarkerTag]: { payload: ReplayMarkerPayloads[Tag]; tag: Tag } }[ReplayMarkerTag];
```

Defined in: [packages/rx-plugin-replay/src/markers.ts:37](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/markers.ts#L37)

[parseReplayMarker](/api/rx-plugin-replay/functions/parseReplayMarker.md) 的结果。
