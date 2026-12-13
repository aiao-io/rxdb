# checkConfigConflicts()

```ts
function checkConfigConflicts(constraints, selection): string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-validate.ts:137](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-validate.ts#L137)

依赖约束冲突判定（AC#2）：对给定配置输入分别求两侧条件，按种类判冲突。

## Parameters

| Parameter     | Type                                 | Description                        |
| ------------- | ------------------------------------ | ---------------------------------- |
| `constraints` | `ConfigConstraintInput`[]            | 依赖约束（含已解析的两侧条件）     |
| `selection`   | `Record`&lt;`string`, `string`[]&gt; | 配置输入（特征 code → 选中值集合） |

## Returns

`string`[]

冲突清单（中文消息，按约束顺序；空 = 无冲突）

## Remarks

只做「条件 → 条件」一级求值，约束之间不做推理（求解契约：外挂求解器在冲突清单上
做约束传播，不在本函数内）。未知种类按违约报告——数据损坏也要出声，不静默跳过。
