# validateSqliteNumericOption()

```ts
function validateSqliteNumericOption(name, value, defaultValue, options?): number;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L57)

校验 SQLite 客户端的整数数值选项。

## Parameters

| Parameter            | Type                           | Description          |
| -------------------- | ------------------------------ | -------------------- |
| `name`               | `string`                       | 选项名               |
| `value`              | `unknown`                      | 运行时输入值         |
| `defaultValue`       | `number`                       | 未提供时使用的默认值 |
| `options?`           | \{ `allowZero?`: `boolean`; \} | 是否允许零           |
| `options.allowZero?` | `boolean`                      | -                    |

## Returns

`number`

已校验的整数值
