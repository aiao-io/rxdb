# ReplayMarker

```ts
type ReplayMarker = { [Tag in ReplayMarkerTag]: { payload: ReplayMarkerPayloads[Tag]; tag: Tag } }[ReplayMarkerTag];
```

Defined in: [rxio-plugin-replay/src/markers.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/markers.ts#L37)

[parseReplayMarker](/api/rxio-plugin-replay/functions/parseReplayMarker.md) 的结果。
