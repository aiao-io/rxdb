# expandBom()

```ts
function expandBom(adapter, context, target, options?): Promise<ExpansionResult>;
```

Defined in: [rx-plugin-bom/src/resolve/expansion-api.ts:44](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion-api.ts#L44)

按需加载下钻引擎，保持显式上下文、单快照与预算合同。

## Parameters

| Parameter  | Type                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `adapter`  | `BomLocalAdapter`                                                         |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`   | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |
| `options?` | [`ExpansionOptions`](/api/rx-plugin-bom/interfaces/ExpansionOptions.md)   |

## Returns

`Promise`&lt;[`ExpansionResult`](/api/rx-plugin-bom/interfaces/ExpansionResult.md)&gt;
