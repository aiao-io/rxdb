# ReplayMarker

```ts
type ReplayMarker = { [Tag in ReplayMarkerTag]: { payload: ReplayMarkerPayloads[Tag]; tag: Tag } }[ReplayMarkerTag];
```

Defined in: [rxio-plugin-replay/src/markers.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/markers.ts#L37)

[parseReplayMarker](/api/rxio-plugin-replay/functions/parseReplayMarker.md) 的结果。
