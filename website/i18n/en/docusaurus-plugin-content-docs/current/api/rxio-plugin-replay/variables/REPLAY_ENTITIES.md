# REPLAY_ENTITIES

```ts
const REPLAY_ENTITIES: readonly EntityType[];
```

Defined in: [rxio-plugin-replay/src/entities.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/entities.ts#L96)

录制库需要的全部实体；`createRecordingDb` 工厂收到的就是这一组，原样交给 `new RxDB({ entities })`。
