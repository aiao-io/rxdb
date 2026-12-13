# serializeDevToolsValue()

```ts
function serializeDevToolsValue(value): unknown;
```

Defined in: [rx-devtools/src/serializer.ts:215](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/serializer.ts#L215)

将运行时值转换为脱离原对象且 JSON 安全的 DevTools wire 值。

## Parameters

| Parameter | Type      | Description                      |
| --------- | --------- | -------------------------------- |
| `value`   | `unknown` | 作为只读诊断信息公开的运行时值。 |

## Returns

`unknown`

JSON 安全的数据；bigint 和二进制叶节点使用带版本的信封。
