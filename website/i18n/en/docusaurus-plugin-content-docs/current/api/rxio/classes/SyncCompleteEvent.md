# SyncCompleteEvent

Defined in: [rxio/src/rxio-events.ts:504](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L504)

同步完成事件

当 pull() 或 push() 操作成功完成时触发

## Constructors

### Constructor

```ts
new SyncCompleteEvent(direction, result): SyncCompleteEvent;
```

Defined in: [rxio/src/rxio-events.ts:507](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L507)

#### Parameters

| Parameter   | Type                                                                                                        | Description |
| ----------- | ----------------------------------------------------------------------------------------------------------- | ----------- |
| `direction` | [`SyncDirection`](/api/rxio/type-aliases/SyncDirection.md)                                                  | 同步方向    |
| `result`    | \| [`PullResult`](/api/rxio/interfaces/PullResult.md) \| [`PushResult`](/api/rxio/interfaces/PushResult.md) | 同步结果    |

#### Returns

`SyncCompleteEvent`

## Properties

### direction \{#direction\}

```ts
readonly direction: SyncDirection;
```

Defined in: [rxio/src/rxio-events.ts:509](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L509)

同步方向

---

### result \{#result\}

```ts
readonly result:
  | PullResult
  | PushResult;
```

Defined in: [rxio/src/rxio-events.ts:511](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L511)

同步结果

---

### type \{#type\}

```ts
readonly type: "SYNC_COMPLETE" = SYNC_COMPLETE_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:505](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L505)
