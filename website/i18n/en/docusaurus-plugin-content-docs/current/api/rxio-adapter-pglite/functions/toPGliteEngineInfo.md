# toPGliteEngineInfo()

```ts
function toPGliteEngineInfo(version): PGliteEngineInfo;
```

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L59)

由 `SHOW server_version` 的原文算出引擎信息。

## Parameters

| Parameter | Type     | Description                               |
| --------- | -------- | ----------------------------------------- |
| `version` | `string` | `SHOW server_version` 的原文，例如 `17.5` |

## Returns

[`PGliteEngineInfo`](/api/rxio-adapter-pglite/interfaces/PGliteEngineInfo.md)

引擎信息

## Remarks

桌面 host 在目标库还不存在时就要回答引擎版本，拿到的是版本原文而不是可查询的运行时，
所以兼容键的算法单独导出，两端共用。
