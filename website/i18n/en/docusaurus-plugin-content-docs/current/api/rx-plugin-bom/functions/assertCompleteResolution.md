# assertCompleteResolution()

```ts
function assertCompleteResolution(result): void;
```

Defined in: [rx-plugin-bom/src/resolve/expansion-api.ts:28](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion-api.ts#L28)

完整性守卫（US-510 AC#11）：截断结果与未裁决备选不是完整结果，
数量 / 成本 / 导出等消费方必须先过此守卫，不得把部分结果当完整结构。

## Parameters

| Parameter | Type                                                                                                                                                | Description           |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `result`  | \| [`ResolutionResult`](/api/rx-plugin-bom/interfaces/ResolutionResult.md) \| [`ExpansionResult`](/api/rx-plugin-bom/interfaces/ExpansionResult.md) | 解析或展开 / 反查结果 |

## Returns

`void`
