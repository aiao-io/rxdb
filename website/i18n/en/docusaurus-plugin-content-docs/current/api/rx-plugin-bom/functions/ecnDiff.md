# ecnDiff()

```ts
function ecnDiff(adapter, ecnId): Promise<EcnDiffResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn-api.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn-api.ts#L21)

按需读取ECN生效前后的发生项差异。

## Parameters

| Parameter | Type              | Description    |
| --------- | ----------------- | -------------- |
| `adapter` | `BomLocalAdapter` | 显式本地适配器 |
| `ecnId`   | `string`          | 变更单标识     |

## Returns

`Promise`&lt;[`EcnDiffResult`](/api/rx-plugin-bom/interfaces/EcnDiffResult.md)&gt;

同一快照中按逻辑行对齐的差异；前后发生项携带单位、换算、损耗及投料规则
