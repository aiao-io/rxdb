# EntityRemoteCreatedEvent

Defined in: [rxio/src/rxio-events.ts:367](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L367)

远程实体创建事件

## Constructors

### Constructor

```ts
new EntityRemoteCreatedEvent(entities): EntityRemoteCreatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:369](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L369)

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

Defined in: [rxio/src/rxio-events.ts:369](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L369)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_CREATE' = ENTITY_REMOTE_CREATE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:368](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L368)
