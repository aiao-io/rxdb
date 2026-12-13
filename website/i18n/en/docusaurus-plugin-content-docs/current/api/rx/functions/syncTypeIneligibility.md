# syncTypeIneligibility()

```ts
function syncTypeIneligibility(syncType): string;
```

Defined in: [packages/rx/src/sync-contract/sync-type-utils.ts:202](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/sync-type-utils.ts#L202)

**`Internal`**

读取某个同步类型在指定方向上不具备能力的原因

## Parameters

| Parameter  | Type                                                               | Description |
| ---------- | ------------------------------------------------------------------ | ----------- |
| `syncType` | [`RepositorySyncType`](/api/rx/type-aliases/RepositorySyncType.md) | 同步类型    |

## Returns

`string`

原因短语（调用方需自行确认该方向确实不具备能力）
