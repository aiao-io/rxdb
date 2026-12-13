# AiaoRxReplayRecordOptions

```ts
type AiaoRxReplayRecordOptions = Pick<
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

Defined in: [packages/rx-plugin-replay/src/options.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/options.ts#L12)

透传给 rrweb `record()` 的脱敏 / 屏蔽选项子集；含义照 rrweb 文档。
