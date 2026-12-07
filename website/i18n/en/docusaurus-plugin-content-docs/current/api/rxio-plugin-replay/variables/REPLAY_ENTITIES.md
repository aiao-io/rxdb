# REPLAY_ENTITIES

```ts
const REPLAY_ENTITIES: readonly EntityType[];
```

Defined in: [rxio-plugin-replay/src/entities.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/entities.ts#L96)

录制库需要的全部实体；`createRecordingDb` 工厂收到的就是这一组，原样交给 `new RxDB({ entities })`。
