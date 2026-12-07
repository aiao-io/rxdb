# EntityLocalCreatedEvent

Defined in: [rxio/src/rxio-events.ts:341](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L341)

本地实体创建成功事件

当实体成功持久化到数据库时触发。

## Constructors

### Constructor

```ts
new EntityLocalCreatedEvent(entities): EntityLocalCreatedEvent;
```

Defined in: [rxio/src/rxio-events.ts:343](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L343)

#### Parameters

| Parameter  | Type                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities` | [`RxDBEntityLocalCreatedEventData`](/api/rxio/interfaces/RxDBEntityLocalCreatedEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalCreatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalCreatedEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:343](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L343)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_CREATE' = ENTITY_LOCAL_CREATE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:342](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L342)
