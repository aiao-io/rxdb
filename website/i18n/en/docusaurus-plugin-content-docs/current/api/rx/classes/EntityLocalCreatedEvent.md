# EntityLocalCreatedEvent

Defined in: [rx/src/rx-events.ts:341](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L341)

本地实体创建成功事件

当实体成功持久化到数据库时触发。

## Constructors

### Constructor

```ts
new EntityLocalCreatedEvent(entities): EntityLocalCreatedEvent;
```

Defined in: [rx/src/rx-events.ts:343](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L343)

#### Parameters

| Parameter  | Type                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityLocalCreatedEventData`](/api/rx/interfaces/RxDBEntityLocalCreatedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalCreatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalCreatedEventData<EntityType>[];
```

Defined in: [rx/src/rx-events.ts:343](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L343)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_CREATE' = ENTITY_LOCAL_CREATE_EVENT;
```

Defined in: [rx/src/rx-events.ts:342](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L342)
