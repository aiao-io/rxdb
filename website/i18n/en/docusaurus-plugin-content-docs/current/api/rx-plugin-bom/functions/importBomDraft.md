# importBomDraft()

```ts
function importBomDraft(adapter, payload): Promise<BomImportResult>;
```

Defined in: [rx-plugin-bom/src/resolve/integration-api.ts:29](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/integration-api.ts#L29)

按需装载原子草稿导入，发布仍由调用方显式执行。

## Parameters

| Parameter | Type              | Description        |
| --------- | ----------------- | ------------------ |
| `adapter` | `BomLocalAdapter` | 显式本地适配器     |
| `payload` | `unknown`         | 待校验的版本化数据 |

## Returns

`Promise`&lt;[`BomImportResult`](/api/rx-plugin-bom/interfaces/BomImportResult.md)&gt;

草稿头或原子回滚的诊断
