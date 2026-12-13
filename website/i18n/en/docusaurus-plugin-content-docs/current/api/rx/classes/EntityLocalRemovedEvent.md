# EntityLocalRemovedEvent

Defined in: [packages/rx/src/rx-events.ts:361](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L361)

本地实体删除成功事件

当实体从数据库中被成功删除时触发。

## Constructors

### Constructor

```ts
new EntityLocalRemovedEvent(entities): EntityLocalRemovedEvent;
```

Defined in: [packages/rx/src/rx-events.ts:363](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L363)

#### Parameters

| Parameter  | Type                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities` | [`AiaoRxEntityLocalRemovedEventData`](/api/rx/interfaces/AiaoRxEntityLocalRemovedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalRemovedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: AiaoRxEntityLocalRemovedEventData<EntityType>[];
```

Defined in: [packages/rx/src/rx-events.ts:363](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L363)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_REMOVE' = ENTITY_LOCAL_REMOVE_EVENT;
```

Defined in: [packages/rx/src/rx-events.ts:362](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L362)
