# whereUsed()

```ts
function whereUsed(adapter, context, target, options?): Promise<ExpansionResult>;
```

Defined in: [rx-plugin-bom/src/resolve/expansion-api.ts:52](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/expansion-api.ts#L52)

按需加载反查引擎，保留每条使用方路径及截断标记。

## Parameters

| Parameter  | Type                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `adapter`  | `BomLocalAdapter`                                                         |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`   | [`WhereUsedTarget`](/api/rx-plugin-bom/interfaces/WhereUsedTarget.md)     |
| `options?` | [`ExpansionOptions`](/api/rx-plugin-bom/interfaces/ExpansionOptions.md)   |

## Returns

`Promise`&lt;[`ExpansionResult`](/api/rx-plugin-bom/interfaces/ExpansionResult.md)&gt;
