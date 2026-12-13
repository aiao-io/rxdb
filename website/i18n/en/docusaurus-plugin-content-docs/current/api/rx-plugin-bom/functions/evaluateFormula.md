# evaluateFormula()

```ts
function evaluateFormula(formula, params): string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/formula.ts:237](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/formula.ts#L237)

求值公式（受限语法），返回规范十进制串。

## Parameters

| Parameter | Type                               | Description                                                                                                          |
| --------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `formula` | `string`                           | 公式文本（持久化时连同 [FORMULA\_GRAMMAR\_VERSION](/api/rx-plugin-bom/variables/FORMULA_GRAMMAR_VERSION.md) 一起记） |
| `params`  | `Record`&lt;`string`, `string`&gt; | 命名参数（值走入口规范化，接受指数写法）                                                                             |

## Returns

`string`

规范十进制串（34 位有效数字、half-even 中间量）

## Throws

[BomQuantityError](/api/rx-plugin-bom/classes/BomQuantityError.md) 缺参 / 语法错 / 括号嵌套超 64 层 / 除零 / 负结果
