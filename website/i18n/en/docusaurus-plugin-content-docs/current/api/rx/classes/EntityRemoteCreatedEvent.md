# EntityRemoteCreatedEvent

Defined in: [packages/rx/src/rx-events.ts:367](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L367)

远程实体创建事件

## Constructors

### Constructor

```ts
new EntityRemoteCreatedEvent(entities): EntityRemoteCreatedEvent;
```

Defined in: [packages/rx/src/rx-events.ts:369](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L369)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`AiaoRxEntityRemoteCreatedEventData`](/api/rx/interfaces/AiaoRxEntityRemoteCreatedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteCreatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: AiaoRxEntityRemoteCreatedEventData<EntityType>[];
```

Defined in: [packages/rx/src/rx-events.ts:369](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L369)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_CREATE' = ENTITY_REMOTE_CREATE_EVENT;
```

Defined in: [packages/rx/src/rx-events.ts:368](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L368)
