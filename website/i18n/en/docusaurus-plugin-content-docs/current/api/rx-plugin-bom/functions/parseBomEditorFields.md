# parseBomEditorFields()

```ts
function parseBomEditorFields(fields): BomOccurrencePatch;
```

Defined in: [rx-plugin-bom/src/view-fields.ts:37](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/view-fields.ts#L37)

三端共用的表单转换；十进制值仍由仓储规范化，空工序与结束日期表示 null。

## Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `fields`  | [`BomEditorFields`](/api/rx-plugin-bom/interfaces/BomEditorFields.md) |

## Returns

[`BomOccurrencePatch`](/api/rx-plugin-bom/type-aliases/BomOccurrencePatch.md)
