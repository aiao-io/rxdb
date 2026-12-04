# has()

```ts
function has(value, path): boolean;
```

Defined in: [utils/src/object/has.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/object/has.ts#L10)

检查对象是否包含指定的嵌套自有属性。

## Parameters

| Parameter | Type      | Description  |
| --------- | --------- | ------------ |
| `value`   | `unknown` | 要检查的值   |
| `path`    | `string`  | 点号分隔路径 |

## Returns

`boolean`

每一级都为自有属性时返回 true
