# validateConditionReferences()

```ts
function validateConditionReferences(expression, knownChars, knownValues): void;
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-validate.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-validate.ts#L76)

保存期校验选择条件的引用（AC#5）：解析后遍历 AST，特征与值必须存在于已知集合。

## Parameters

| Parameter     | Type                                                                  | Description                                        |
| ------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| `expression`  | `string`                                                              | 条件表达式文本                                     |
| `knownChars`  | `Set`&lt;`string`&gt;                                                 | 已存在的特征 code 集合（如本组织的 config_char）   |
| `knownValues` | `Set`&lt;`string`&gt; \| `Map`&lt;`string`, `Set`&lt;`string`&gt;&gt; | 已存在的选项值集合（如本组织的 config_char_value） |

## Returns

`void`

## Remarks

语法错误由 [parseCondition](/api/rx-plugin-bom/functions/parseCondition.md) 原样上抛（BomConfigSyntaxError，是 BomConfigError 的子类）；
未知标识逐个收集、一次性点名（每个都带行 / 列位置），不静默放行。

## Throws

[BomConfigError](/api/rx-plugin-bom/classes/BomConfigError.md) 引用未知特征 / 值（点名标识与位置）
