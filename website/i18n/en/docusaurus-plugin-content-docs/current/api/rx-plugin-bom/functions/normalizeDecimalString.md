# normalizeDecimalString()

```ts
function normalizeDecimalString(input, field): string;
```

Defined in: [rx-plugin-bom/src/decimal.utils.ts:113](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/decimal.utils.ts#L113)

把入口输入规范化为规范十进制串

## Parameters

| Parameter | Type      | Description                                  |
| --------- | --------- | -------------------------------------------- |
| `input`   | `unknown` | 入口值（接受指数写法、前导零、尾随零、`-0`） |
| `field`   | `string`  | 字段名（错误消息点名用）                     |

## Returns

`string`

规范十进制串

## Throws

[BomDecimalFormatError](/api/rx-plugin-bom/classes/BomDecimalFormatError.md) 非有限值、空串、语法错、指数绝对值超 6144、超 34 位有效数字、负值（首期）
