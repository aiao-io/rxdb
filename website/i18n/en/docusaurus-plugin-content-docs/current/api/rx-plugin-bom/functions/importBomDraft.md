# importBomDraft()

```ts
function importBomDraft(adapter, payload): Promise<BomImportResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/integration-api.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/integration-api.ts#L29)

按需装载原子草稿导入，发布仍由调用方显式执行。

## Parameters

| Parameter | Type              | Description        |
| --------- | ----------------- | ------------------ |
| `adapter` | `BomLocalAdapter` | 显式本地适配器     |
| `payload` | `unknown`         | 待校验的版本化数据 |

## Returns

`Promise`&lt;[`BomImportResult`](/api/rx-plugin-bom/interfaces/BomImportResult.md)&gt;

草稿头或原子回滚的诊断
