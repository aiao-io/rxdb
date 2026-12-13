# resolveBom()

```ts
function resolveBom(adapter, context, target): Promise<ResolutionResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolver.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolver.ts#L89)

按上下文解析父修订 / 头 / 行发生项，返回有效行集与 manifest。

## Parameters

| Parameter | Type                                                                      | Description                                                          |
| --------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         | 本地适配器（全部读取在 `adapter.transaction` 的一个读事务里，AC#15） |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) | 解析上下文                                                           |
| `target`  | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         | 解析目标（按时点或显式修订）                                         |

## Returns

`Promise`&lt;[`ResolutionResult`](/api/rx-plugin-bom/interfaces/ResolutionResult.md)&gt;

解析结果；多备选且未指定时 `occurrences` 为空、manifest 标 `unresolved`

## Throws

[BomResolutionError](/api/rx-plugin-bom/classes/BomResolutionError.md) 指定的 `alternativeNo` 在根修订上不存在
