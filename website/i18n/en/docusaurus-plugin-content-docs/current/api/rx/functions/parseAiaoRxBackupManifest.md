# parseAiaoRxBackupManifest()

```ts
function parseAiaoRxBackupManifest(value): AiaoRxBackupManifest;
```

Defined in: [packages/rx/src/backup/backup-manifest.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-manifest.ts#L96)

校验并规范化归档 manifest。

## Parameters

| Parameter | Type      | Description         |
| --------- | --------- | ------------------- |
| `value`   | `unknown` | `JSON.parse` 的结果 |

## Returns

[`AiaoRxBackupManifest`](/api/rx/interfaces/AiaoRxBackupManifest.md)

结构合格的 manifest

## Remarks

逐字段检查类型与取值；任何缺失、多出语义或格式版本不认识都报 `incompatible_archive`，
`details.field` 用点路径指出第一个出问题的字段。返回值是新对象，不引用输入。

## Throws

AiaoRxBackupError `incompatible_archive`
