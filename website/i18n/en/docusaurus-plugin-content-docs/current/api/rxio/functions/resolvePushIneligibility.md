# resolvePushIneligibility()

```ts
function resolvePushIneligibility(rxdb, namespace, entity, syncType): Promise<string | undefined>;
```

Defined in: [rxio/src/sync-contract/sync-record-utils.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-record-utils.ts#L101)

**`Internal`**

判定某个 repository 当前能否推送（syncType + `RxDBSync.enabled` 两道）

## Parameters

| Parameter   | Type                                                                 | Description      |
| ----------- | -------------------------------------------------------------------- | ---------------- |
| `rxdb`      | [`RxDB`](/api/rxio/classes/RxDB.md)                                  | RxDB 实例        |
| `namespace` | `string`                                                             | 命名空间         |
| `entity`    | `string`                                                             | 实体名           |
| `syncType`  | [`RepositorySyncType`](/api/rxio/type-aliases/RepositorySyncType.md) | 已解析的同步类型 |

## Returns

`Promise`&lt;`string` \| `undefined`&gt;

不具备资格时返回可读原因，具备资格时返回 `undefined`

## Remarks

短路规则同 [resolvePullIneligibility](/api/rxio/functions/resolvePullIneligibility.md)。
