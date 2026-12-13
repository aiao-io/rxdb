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

Defined in: [rx-plugin-replay/src/options.ts:12](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/options.ts#L12)

透传给 rrweb `record()` 的脱敏 / 屏蔽选项子集；含义照 rrweb 文档。
