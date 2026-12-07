# EntityLocalNewEvent

Defined in: [rxio/src/rxio-events.ts:331](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L331)

本地实体初始化事件

当实体通过构造函数被实例化(new)时触发。
此时实体对象已创建但尚未持久化到数据库。

## Constructors

### Constructor

```ts
new EntityLocalNewEvent(entities): EntityLocalNewEvent;
```

Defined in: [rxio/src/rxio-events.ts:333](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L333)

#### Parameters

| Parameter  | Type                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities` | [`RxDBEntityLocalNewEventData`](/api/rxio/interfaces/RxDBEntityLocalNewEventData.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt;[] |

#### Returns

`EntityLocalNewEvent`

## Properties

### entities \{#entities\}

```ts
readonly entities: RxDBEntityLocalNewEventData<EntityType>[];
```

Defined in: [rxio/src/rxio-events.ts:333](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L333)

---

### type \{#type\}

```ts
type: 'ENTITY_LOCAL_NEW' = ENTITY_LOCAL_NEW_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:332](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L332)
