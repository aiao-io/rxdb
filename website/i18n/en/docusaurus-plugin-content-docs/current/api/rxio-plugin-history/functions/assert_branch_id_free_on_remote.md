# assert_branch_id_free_on_remote()

```ts
function assert_branch_id_free_on_remote(version, branchId): Promise<void>;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L88)

**`Internal`**

远端已有同名分支就拒绝。

## Parameters

| Parameter  | Type                                                                      | Description          |
| ---------- | ------------------------------------------------------------------------- | -------------------- |
| `version`  | [`VersionManager`](/api/rxio-plugin-history/interfaces/VersionManager.md) | 取远端配置与远端仓库 |
| `branchId` | `string`                                                                  | 要建的分支 id        |

## Returns

`Promise`&lt;`void`&gt;

## Throws

RxDBError 远端已有同名分支时

## Remarks

没配远端、或远端适配器不支持查询时不查：这是一次尽力而为的预检，真正的互斥由本地主键约束兜底。
它是网络往返，调用方必须在事务**外**调它，理由见 create\_branch。
