# EntityRemoteRemovedEvent

Defined in: [rxio/src/rxio-events.ts:379](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L379)

远程实体删除事件

## Constructors

### Constructor

```ts
new EntityRemoteRemovedEvent(entities): EntityRemoteRemovedEvent;
```

Defined in: [rxio/src/rxio-events.ts:381](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L381)

#### Parameters

| Parameter  | Type                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityRemoteRemovedEventData`](/api/rxio/interfaces/RxDBEntityRemoteRemovedEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityRemoteRemovedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityRemoteRemovedEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:381](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L381)

---

### type \{#type\}

```ts
type: 'ENTITY_REMOTE_REMOVE' = ENTITY_REMOTE_REMOVE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:380](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L380)
