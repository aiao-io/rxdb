# EntityLocalRemovedEvent

Defined in: [rxio/src/rxio-events.ts:361](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L361)

本地实体删除成功事件

当实体从数据库中被成功删除时触发。

## Constructors

### Constructor

```ts
new EntityLocalRemovedEvent(entities): EntityLocalRemovedEvent;
```

Defined in: [rxio/src/rxio-events.ts:363](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L363)

#### Parameters

| Parameter  | Type                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities` | [`RxDBEntityLocalRemovedEventData`](/api/rxio/interfaces/RxDBEntityLocalRemovedEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalRemovedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalRemovedEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:363](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L363)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_REMOVE' = ENTITY_LOCAL_REMOVE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:362](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L362)
