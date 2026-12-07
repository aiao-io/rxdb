# SyncErrorEvent

Defined in: [rxio/src/rxio-events.ts:520](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L520)

同步错误事件

当 pull() 或 push() 操作失败时触发

## Constructors

### Constructor

```ts
new SyncErrorEvent(direction, error): SyncErrorEvent;
```

Defined in: [rxio/src/rxio-events.ts:523](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L523)

#### Parameters

| Parameter   | Type                                                       | Description |
| ----------- | ---------------------------------------------------------- | ----------- |
| `direction` | [`SyncDirection`](/api/rxio/type-aliases/SyncDirection.md) | 同步方向    |
| `error`     | `Error`                                                    | 错误信息    |

#### Returns

`SyncErrorEvent`

## Properties

### direction \{#direction\}

```ts
readonly direction: SyncDirection;
```

Defined in: [rxio/src/rxio-events.ts:525](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L525)

同步方向

---

### error \{#error\}

```ts
readonly error: Error;
```

Defined in: [rxio/src/rxio-events.ts:527](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L527)

错误信息

---

### type \{#type\}

```ts
readonly type: "SYNC_ERROR" = SYNC_ERROR_EVENT;
```

Defined in: [rxio/src/rxio-events.ts:521](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L521)
