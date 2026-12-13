# resolvePushIneligibility()

```ts
function resolvePushIneligibility(rx, namespace, entity, syncType): Promise<string | undefined>;
```

Defined in: [packages/rx/src/sync-contract/sync-record-utils.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/sync-record-utils.ts#L101)

**`Internal`**

判定某个 repository 当前能否推送（syncType + `AiaoRxSync.enabled` 两道）

## Parameters

| Parameter   | Type                                                               | Description      |
| ----------- | ------------------------------------------------------------------ | ---------------- |
| `rx`        | [`AiaoRx`](/api/rx/classes/AiaoRx.md)                              | AiaoRx 实例      |
| `namespace` | `string`                                                           | 命名空间         |
| `entity`    | `string`                                                           | 实体名           |
| `syncType`  | [`RepositorySyncType`](/api/rx/type-aliases/RepositorySyncType.md) | 已解析的同步类型 |

## Returns

`Promise`&lt;`string` \| `undefined`&gt;

不具备资格时返回可读原因，具备资格时返回 `undefined`

## Remarks

短路规则同 [resolvePullIneligibility](/api/rx/functions/resolvePullIneligibility.md)。
