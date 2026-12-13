# explodeBom()

```ts
function explodeBom(adapter, context, target, options): Promise<ExplosionResult>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/explosion-api.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/explosion-api.ts#L14)

按需装载数量引擎，保留单快照、预算与部分结果合同。

## Parameters

| Parameter | Type                                                                      | Description                      |
| --------- | ------------------------------------------------------------------------- | -------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         | 显式本地适配器                   |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) | 完整解析上下文                   |
| `target`  | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         | 根物料或修订                     |
| `options` | [`ExplosionOptions`](/api/rx-plugin-bom/interfaces/ExplosionOptions.md)   | 计划量、公式参数、预算与取消信号 |

## Returns

`Promise`&lt;[`ExplosionResult`](/api/rx-plugin-bom/interfaces/ExplosionResult.md)&gt;

带manifest的数量结果
