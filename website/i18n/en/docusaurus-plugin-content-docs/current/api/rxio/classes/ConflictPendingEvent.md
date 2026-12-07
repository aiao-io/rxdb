# ConflictPendingEvent

Defined in: [rxio/src/rxio-events.ts:554](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L554)

冲突待处理事件

当有冲突解决结果为 DEFER 时触发

## Constructors

### Constructor

```ts
new ConflictPendingEvent(conflicts): ConflictPendingEvent;
```

Defined in: [rxio/src/rxio-events.ts:557](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L557)

#### Parameters

| Parameter   | Type                                             | Description      |
| ----------- | ------------------------------------------------ | ---------------- |
| `conflicts` | [`Conflict`](/api/rxio/interfaces/Conflict.md)[] | 待处理的冲突列表 |

#### Returns

`ConflictPendingEvent`

## Properties

### conflicts \{#conflicts\}

```ts
readonly conflicts: Conflict[];
```

Defined in: [rxio/src/rxio-events.ts:559](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L559)

待处理的冲突列表

---

### type \{#type\}

```ts
readonly type: "CONFLICT_PENDING" = CONFLICT_PENDING_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:555](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L555)
