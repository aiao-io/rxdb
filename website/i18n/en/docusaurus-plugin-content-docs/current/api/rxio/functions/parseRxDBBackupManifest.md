# parseRxDBBackupManifest()

```ts
function parseRxDBBackupManifest(value): RxDBBackupManifest;
```

Defined in: [rxio/src/backup/backup-manifest.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-manifest.ts#L76)

校验并规范化归档 manifest。

## Parameters

| Parameter | Type      | Description         |
| --------- | --------- | ------------------- |
| `value`   | `unknown` | `JSON.parse` 的结果 |

## Returns

[`RxDBBackupManifest`](/api/rxio/interfaces/RxDBBackupManifest.md)

结构合格的 manifest

## Remarks

逐字段检查类型与取值；任何缺失、多出语义或格式版本不认识都报 `incompatible_archive`，
`details.field` 用点路径指出第一个出问题的字段。返回值是新对象，不引用输入。

## Throws

RxDBBackupError `incompatible_archive`
