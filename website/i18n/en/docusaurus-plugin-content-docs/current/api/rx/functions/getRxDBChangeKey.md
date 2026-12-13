# getRxDBChangeKey()

```ts
function getRxDBChangeKey<T>(change): string;
```

Defined in: [rx/src/sync-contract/VersionManager.utils.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/VersionManager.utils.ts#L9)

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
