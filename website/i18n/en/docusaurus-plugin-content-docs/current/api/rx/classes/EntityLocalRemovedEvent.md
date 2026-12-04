# EntityLocalRemovedEvent

Defined in: [rx/src/rx-events.ts:361](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L361)

本地实体删除成功事件

当实体从数据库中被成功删除时触发。

## Constructors

### Constructor

```ts
new EntityLocalRemovedEvent(entities): EntityLocalRemovedEvent;
```

Defined in: [rx/src/rx-events.ts:363](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L363)

#### Parameters

| Parameter  | Type                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entities` | [`RxDBEntityLocalRemovedEventData`](/api/rx/interfaces/RxDBEntityLocalRemovedEventData.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalRemovedEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalRemovedEventData<EntityType>[];
```

Defined in: [rx/src/rx-events.ts:363](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L363)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_REMOVE' = ENTITY_LOCAL_REMOVE_EVENT;
```

Defined in: [rx/src/rx-events.ts:362](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L362)
