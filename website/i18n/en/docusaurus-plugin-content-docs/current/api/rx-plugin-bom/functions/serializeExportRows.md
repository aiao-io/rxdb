# serializeExportRows()

```ts
function serializeExportRows(rows, meta): BomExportPayload;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:313](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L313)

把各层行批序列化为导出体：按层分桶；行宽必须与契约列宽一致；十进制字段必须是规范
十进制串（可空列 `null` 放行），非规范即抛、点名表与列——契约只产出可信的十进制文本。

## Parameters

| Parameter | Type                                                                          | Description                                                                                                 |
| --------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `rows`    | [`ExportRowBatch`](/api/rx-plugin-bom/interfaces/ExportRowBatch.md)[]         | 各层行批（位置数组，列序见 [EXPORT\_TABLE\_COLUMNS](/api/rx-plugin-bom/variables/EXPORT_TABLE_COLUMNS.md)） |
| `meta`    | [`ExportSerializeMeta`](/api/rx-plugin-bom/interfaces/ExportSerializeMeta.md) | 组织 / 导出时点 / resolution manifest                                                                       |

## Returns

[`BomExportPayload`](/api/rx-plugin-bom/interfaces/BomExportPayload.md)

导出体

## Throws

[BomExportRejectedError](/api/rx-plugin-bom/classes/BomExportRejectedError.md) 元数据缺失或行宽与契约不符

## Throws

[BomDecimalFormatError](/api/rx-plugin-bom/classes/BomDecimalFormatError.md) 十进制字段非规范串
