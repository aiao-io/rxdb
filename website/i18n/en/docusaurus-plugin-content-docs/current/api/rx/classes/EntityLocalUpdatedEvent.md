# EntityLocalUpdatedEvent

Defined in: [rx/src/rx-events.ts:351](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L351)

本地实体更新成功事件

当实体数据被更新到数据库时触发。

## Constructors

### Constructor

```ts
new EntityLocalUpdatedEvent(entities): EntityLocalUpdatedEvent;
```

Defined in: [rx/src/rx-events.ts:353](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L353)

#### Parameters

| Parameter  | Type                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityLocalUpdatedEventData`](/api/rx/interfaces/RxDBEntityLocalUpdatedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalUpdatedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalUpdatedEventData<EntityType>[];
```

Defined in: [rx/src/rx-events.ts:353](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L353)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_UPDATE' = ENTITY_LOCAL_UPDATE_EVENT;
```

Defined in: [rx/src/rx-events.ts:352](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L352)
