# evaluateCondition()

```ts
function evaluateCondition(ast, selection): boolean;
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-condition.ts:468](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-condition.ts#L468)

求值选择条件：特征未选中 = 该特征的值集合为空。

## Parameters

| Parameter   | Type                                                              | Description                                                |
| ----------- | ----------------------------------------------------------------- | ---------------------------------------------------------- |
| `ast`       | [`ConditionAst`](/api/rx-plugin-bom/type-aliases/ConditionAst.md) | 已解析的条件 AST                                           |
| `selection` | `Record`&lt;`string`, `string`[]&gt;                              | 配置输入（特征 code → 选中值集合；未给的特征按未选中求值） |

## Returns

`boolean`

条件是否满足

## Remarks

`=` 要求选中集合恰含该值；`!=` 要求选中集合不含该值（未选中的特征也算不含）；
`in` 要求选中集合与列表交集非空。三值语义只体现在原子层：未选中特征在 `=` 下为假、
其 `NOT` 为真——布尔组合不再引入「未知」。
