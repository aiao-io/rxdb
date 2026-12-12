# exportBom()

```ts
function exportBom(adapter, context, target, options?): Promise<BomExportPayload>;
```

Defined in: [rx-plugin-bom/src/resolve/integration-api.ts:16](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/integration-api.ts#L16)

按需装载同快照导出，完整性与原始错误仍由共享实现验证。

## Parameters

| Parameter  | Type                                                                      | Description          |
| ---------- | ------------------------------------------------------------------------- | -------------------- |
| `adapter`  | `BomLocalAdapter`                                                         | 显式本地适配器       |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) | 完整解析上下文       |
| `target`   | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         | 根物料或修订         |
| `options?` | [`ExplosionOptions`](/api/rx-plugin-bom/interfaces/ExplosionOptions.md)   | 数量、公式参数及预算 |

## Returns

`Promise`&lt;[`BomExportPayload`](/api/rx-plugin-bom/interfaces/BomExportPayload.md)&gt;

同一事务快照的版本化导出
