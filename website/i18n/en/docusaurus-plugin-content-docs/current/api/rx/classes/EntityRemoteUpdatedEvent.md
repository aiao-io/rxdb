# EntityRemoteUpdatedEvent

Defined in: [packages/rx/src/rx-events.ts:373](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L373)

远程实体更新事件

## Constructors

### Constructor

```ts
new EntityRemoteUpdatedEvent(entities): EntityRemoteUpdatedEvent;
```

Defined in: [packages/rx/src/rx-events.ts:375](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L375)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`AiaoRxEntityRemoteUpdatedEventData`](/api/rx/interfaces/AiaoRxEntityRemoteUpdatedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteUpdatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: AiaoRxEntityRemoteUpdatedEventData<EntityType>[];
```

Defined in: [packages/rx/src/rx-events.ts:375](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L375)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_UPDATE' = ENTITY_REMOTE_UPDATE_EVENT;
```

Defined in: [packages/rx/src/rx-events.ts:374](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L374)
