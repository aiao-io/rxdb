# EntityRemoteUpdatedEvent

Defined in: [rxio/src/rxio-events.ts:373](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L373)

远程实体更新事件

## Constructors

### Constructor

```ts
new EntityRemoteUpdatedEvent(entities): EntityRemoteUpdatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:375](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L375)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityRemoteUpdatedEventData`](/api/rxio/interfaces/RxDBEntityRemoteUpdatedEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteUpdatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityRemoteUpdatedEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:375](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L375)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_UPDATE' = ENTITY_REMOTE_UPDATE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:374](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L374)
