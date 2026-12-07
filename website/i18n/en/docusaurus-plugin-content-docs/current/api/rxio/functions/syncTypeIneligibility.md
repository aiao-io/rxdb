# syncTypeIneligibility()

```ts
function syncTypeIneligibility(syncType): string;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:202](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/sync-type-utils.ts#L202)

**`Internal`**

读取某个同步类型在指定方向上不具备能力的原因

## Parameters

| Parameter  | Type                                                                 | Description |
| ---------- | -------------------------------------------------------------------- | ----------- |
| `syncType` | [`RepositorySyncType`](/api/rxio/type-aliases/RepositorySyncType.md) | 同步类型    |

## Returns

`string`

原因短语（调用方需自行确认该方向确实不具备能力）
