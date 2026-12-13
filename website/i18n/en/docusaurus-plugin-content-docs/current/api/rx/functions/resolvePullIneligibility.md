# resolvePullIneligibility()

```ts
function resolvePullIneligibility(rx, namespace, entity, syncType): Promise<string | undefined>;
```

Defined in: [packages/rx/src/sync-contract/sync-record-utils.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/sync-record-utils.ts#L76)

**`Internal`**

判定某个 repository 当前能否拉取（syncType + `AiaoRxSync.enabled` 两道）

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

syncType 先判、**判负就直接返回**，一条系统记录都不读：一个 `none` 仓库没有理由
为了「被拒绝」先开一次本地库。只有 syncType 这关过了，`enabled` 才有意义。
