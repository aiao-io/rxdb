# ConflictPendingEvent

Defined in: [packages/rx/src/rx-events.ts:554](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L554)

冲突待处理事件

当有冲突解决结果为 DEFER 时触发

## Constructors

### Constructor

```ts
new ConflictPendingEvent(conflicts): ConflictPendingEvent;
```

Defined in: [packages/rx/src/rx-events.ts:557](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L557)

#### Parameters

| Parameter   | Type                                           | Description      |
| ----------- | ---------------------------------------------- | ---------------- |
| `conflicts` | [`Conflict`](/api/rx/interfaces/Conflict.md)[] | 待处理的冲突列表 |

#### Returns

`ConflictPendingEvent`

## Properties

### conflicts \{#conflicts\}

```ts
readonly conflicts: Conflict[];
```

Defined in: [packages/rx/src/rx-events.ts:559](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L559)

待处理的冲突列表

---

### type \{#type\}

```ts
readonly type: "CONFLICT_PENDING" = CONFLICT_PENDING_EVENT;
```

Defined in: [packages/rx/src/rx-events.ts:555](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L555)
