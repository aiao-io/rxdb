# parseCondition()

```ts
function parseCondition(expression): object;
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-condition.ts:442](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-condition.ts#L442)

解析选择条件（语法版本 [CONDITION\_GRAMMAR\_VERSION](/api/rx-plugin-bom/variables/CONDITION_GRAMMAR_VERSION.md)）

## Parameters

| Parameter    | Type     | Description                                                     |
| ------------ | -------- | --------------------------------------------------------------- |
| `expression` | `string` | 条件表达式文本（持久化时连同语法版本一起记入 config_condition） |

## Returns

`object`

解析结果（AST 的原子谓词带特征 / 值的位置信息，保存期校验点名用）

### ast

```ts
ast: ConditionAst;
```

## Throws

[BomConfigSyntaxError](/api/rx-plugin-bom/classes/BomConfigSyntaxError.md) 不合最小语法，或括号与 NOT 合计嵌套超过 64 层（点名行 / 列与原因）
