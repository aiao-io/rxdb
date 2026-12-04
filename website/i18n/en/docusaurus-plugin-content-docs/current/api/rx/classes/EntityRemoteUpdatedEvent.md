# EntityRemoteUpdatedEvent

Defined in: [rx/src/rx-events.ts:373](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L373)

远程实体更新事件

## Constructors

### Constructor

```ts
new EntityRemoteUpdatedEvent(entities): EntityRemoteUpdatedEvent;
```

Defined in: [rx/src/rx-events.ts:375](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L375)

#### Parameters

| Parameter  | Type                                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities` | [`RxDBEntityRemoteUpdatedEventData`](/api/rx/interfaces/RxDBEntityRemoteUpdatedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteUpdatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityRemoteUpdatedEventData<EntityType>[];
```

Defined in: [rx/src/rx-events.ts:375](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L375)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_UPDATE' = ENTITY_REMOTE_UPDATE_EVENT;
```

Defined in: [rx/src/rx-events.ts:374](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L374)
