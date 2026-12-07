# SyncBeginEvent

Defined in: [rxio/src/rxio-events.ts:490](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L490)

同步开始事件

当开始执行 pull() 或 push() 操作时触发

## Constructors

### Constructor

```ts
new SyncBeginEvent(direction): SyncBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:493](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L493)

#### Parameters

| Parameter   | Type                                                       | Description |
| ----------- | ---------------------------------------------------------- | ----------- |
| `direction` | [`SyncDirection`](/api/rxio/type-aliases/SyncDirection.md) | 同步方向    |

#### Returns

`SyncBeginEvent`

## Properties

### direction \{#direction\}

```ts
readonly direction: SyncDirection;
```

Defined in: [rxio/src/rxio-events.ts:495](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L495)

同步方向

---

### type \{#type\}

```ts
readonly type: "SYNC_BEGIN" = SYNC_BEGIN_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:491](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L491)
