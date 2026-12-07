# EntityRemoteCreatedEvent

Defined in: [rxio/src/rxio-events.ts:367](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L367)

远程实体创建事件

## Constructors

### Constructor

```ts
new EntityRemoteCreatedEvent(entities): EntityRemoteCreatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:369](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L369)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityRemoteCreatedEventData`](/api/rxio/interfaces/RxDBEntityRemoteCreatedEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteCreatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityRemoteCreatedEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:369](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L369)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_CREATE' = ENTITY_REMOTE_CREATE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:368](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L368)
