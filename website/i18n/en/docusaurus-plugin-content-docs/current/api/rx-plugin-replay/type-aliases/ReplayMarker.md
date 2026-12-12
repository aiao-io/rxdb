# ReplayMarker

```ts
type ReplayMarker = { [Tag in ReplayMarkerTag]: { payload: ReplayMarkerPayloads[Tag]; tag: Tag } }[ReplayMarkerTag];
```

Defined in: [rx-plugin-replay/src/markers.ts:37](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/markers.ts#L37)

[parseReplayMarker](/api/rx-plugin-replay/functions/parseReplayMarker.md) 的结果。
