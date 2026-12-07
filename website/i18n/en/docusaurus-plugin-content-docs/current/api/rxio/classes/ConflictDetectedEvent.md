# ConflictDetectedEvent

Defined in: [rxio/src/rxio-events.ts:536](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L536)

冲突检测事件

当 pull 时检测到本地未同步变更与远程变更冲突时触发

## Constructors

### Constructor

```ts
new ConflictDetectedEvent(
   conflicts,
   resolved,
   deferred
): ConflictDetectedEvent;
```

Defined in: [rxio/src/rxio-events.ts:539](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L539)

#### Parameters

| Parameter   | Type                                             | Description      |
| ----------- | ------------------------------------------------ | ---------------- |
| `conflicts` | [`Conflict`](/api/rxio/interfaces/Conflict.md)[] | 发现的冲突列表   |
| `resolved`  | `number`                                         | 已自动解决的数量 |
| `deferred`  | `number`                                         | 延迟处理的数量   |

#### Returns

`ConflictDetectedEvent`

## Properties

### conflicts \{#conflicts\}

```ts
readonly conflicts: Conflict[];
```

Defined in: [rxio/src/rxio-events.ts:541](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L541)

发现的冲突列表

---

### deferred \{#deferred\}

```ts
readonly deferred: number;
```

Defined in: [rxio/src/rxio-events.ts:545](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L545)

延迟处理的数量

---

### resolved \{#resolved\}

```ts
readonly resolved: number;
```

Defined in: [rxio/src/rxio-events.ts:543](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L543)

已自动解决的数量

---

### type \{#type\}

```ts
readonly type: "CONFLICT_DETECTED" = CONFLICT_DETECTED_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:537](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L537)
