# REPLAY_ENTITIES

```ts
const REPLAY_ENTITIES: readonly EntityType[];
```

Defined in: [packages/rx-plugin-replay/src/entities.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/entities.ts#L96)

录制库需要的全部实体；`createRecordingDb` 工厂收到的就是这一组，原样交给 `new AiaoRx({ entities })`。
