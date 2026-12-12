# expandBom()

```ts
function expandBom(adapter, context, target, options?): Promise<ExpansionResult>;
```

Defined in: [rx-plugin-bom/src/resolve/expansion-api.ts:44](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/expansion-api.ts#L44)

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
