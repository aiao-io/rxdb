# getRxDBChangeKey()

```ts
function getRxDBChangeKey<T>(change): string;
```

Defined in: [rx/src/sync-contract/VersionManager.utils.ts:9](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.utils.ts#L9)

构造业务实体的唯一键（用于 deletes/updates/inserts Map）

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`IRxDBChange`](/api/rx/interfaces/IRxDBChange.md) |

## Parameters

| Parameter | Type | Description     |
| --------- | ---- | --------------- |
| `change`  | `T`  | RxDBChange 实例 |

## Returns

`string`

格式: "namespace:entity:entityId"
