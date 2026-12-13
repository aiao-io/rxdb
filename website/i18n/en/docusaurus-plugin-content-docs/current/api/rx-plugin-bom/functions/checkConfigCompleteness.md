# checkConfigCompleteness()

```ts
function checkConfigCompleteness(selection, requiredChars): string[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/config-validate.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/config-validate.ts#L94)

必选特征完整性判定（AC#3）

## Parameters

| Parameter       | Type                                 | Description                                              |
| --------------- | ------------------------------------ | -------------------------------------------------------- |
| `selection`     | `Record`&lt;`string`, `string`[]&gt; | 配置输入（特征 code → 选中值集合）                       |
| `requiredChars` | `string`[]                           | 必选特征 code 列表（config_char.required = true 的那些） |

## Returns

`string`[]

未赋值的必选特征 code 列表（空 = 配置完整）

## Remarks

未赋值 = 配置输入里没有该特征，或选中值集合为空。返回未赋值特征列表而非部分结构：
调用方据此整体拒绝（US-517 AC#3「不静默产出部分结构」）。返回顺序随 `requiredChars`，
重复 code 只报告一次。
