# EntityRemoteRemovedEvent

Defined in: [packages/rx/src/rx-events.ts:379](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L379)

远程实体删除事件

## Constructors

### Constructor

```ts
new EntityRemoteRemovedEvent(entities): EntityRemoteRemovedEvent;
```

Defined in: [packages/rx/src/rx-events.ts:381](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L381)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`AiaoRxEntityRemoteRemovedEventData`](/api/rx/interfaces/AiaoRxEntityRemoteRemovedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteRemovedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: AiaoRxEntityRemoteRemovedEventData<EntityType>[];
```

Defined in: [packages/rx/src/rx-events.ts:381](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L381)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_REMOVE' = ENTITY_REMOTE_REMOVE_EVENT;
```

Defined in: [packages/rx/src/rx-events.ts:380](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L380)
