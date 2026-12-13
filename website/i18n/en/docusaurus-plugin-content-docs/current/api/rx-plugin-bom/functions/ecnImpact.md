# ecnImpact()

```ts
function ecnImpact(adapter, ecnId): Promise<EcnImpactResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn-api.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn-api.ts#L12)

按需读取ECN影响范围，沿用既有解析与错误合同。

## Parameters

| Parameter | Type              | Description    |
| --------- | ----------------- | -------------- |
| `adapter` | `BomLocalAdapter` | 显式本地适配器 |
| `ecnId`   | `string`          | 变更单标识     |

## Returns

`Promise`&lt;[`EcnImpactResult`](/api/rx-plugin-bom/interfaces/EcnImpactResult.md)&gt;

同一快照中按消耗关系和修订身份匹配的影响范围；同一整机的不同路径分别列出

## Throws

import('./resolution.js').BomResolutionError 使用方候选未裁决

## Throws

import('../types.js').BomTruncationError 命中路径超出 where-used 默认预算（深度 128 / 路径 100,000）
