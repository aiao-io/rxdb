# getSyncCapability()

```ts
function getSyncCapability(syncType): RepositorySyncCapability;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:190](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/sync-type-utils.ts#L190)

读取某个同步类型的能力

## Parameters

| Parameter  | Type                                                                 | Description |
| ---------- | -------------------------------------------------------------------- | ----------- |
| `syncType` | [`RepositorySyncType`](/api/rxio/type-aliases/RepositorySyncType.md) | 同步类型    |

## Returns

[`RepositorySyncCapability`](/api/rxio/interfaces/RepositorySyncCapability.md)

该类型在 pull / push 两个方向上的能力

## Example

```ts
getSyncCapability('remote'); // `{ pull: true,  push: false, offlineWrite: false }`
getSyncCapability('querycache'); // `{ pull: true,  push: false, offlineWrite: true }`
getSyncCapability('local'); // `{ pull: false, push: false, offlineWrite: false }`
```
