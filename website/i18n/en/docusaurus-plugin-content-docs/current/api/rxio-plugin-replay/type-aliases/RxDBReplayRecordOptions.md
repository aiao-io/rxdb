# RxDBReplayRecordOptions

```ts
type RxDBReplayRecordOptions = Pick<
  recordOptions<eventWithTime>,
  | 'maskAllInputs'
  | 'maskInputOptions'
  | 'maskTextSelector'
  | 'maskTextClass'
  | 'blockSelector'
  | 'blockClass'
  | 'ignoreSelector'
>;
```

Defined in: [rxio-plugin-replay/src/options.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/options.ts#L12)

透传给 rrweb `record()` 的脱敏 / 屏蔽选项子集；含义照 rrweb 文档。
