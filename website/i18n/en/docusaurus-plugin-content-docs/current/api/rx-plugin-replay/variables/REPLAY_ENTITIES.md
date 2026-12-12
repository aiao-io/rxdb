# REPLAY_ENTITIES

```ts
const REPLAY_ENTITIES: readonly EntityType[];
```

Defined in: [rx-plugin-replay/src/entities.ts:96](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/entities.ts#L96)

录制库需要的全部实体；`createRecordingDb` 工厂收到的就是这一组，原样交给 `new RxDB({ entities })`。
