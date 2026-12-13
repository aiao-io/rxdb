# normalizeExtValue()

```ts
function normalizeExtValue(ext): string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ext-attr.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ext-attr.ts#L148)

把扩展属性序列化为规范 JSON 文本（键序稳定、无 undefined / 函数）。

## Parameters

| Parameter | Type      | Description            |
| --------- | --------- | ---------------------- |
| `ext`     | `unknown` | 对象，或对象 JSON 文本 |

## Returns

`string`

规范 JSON 文本

## Throws

BomExtAttrError - 字符串输入不是合法 JSON、非对象输入（数组 / 标量 / null），
或对象含无法序列化的值（函数 / symbol / bigint / Date / 非有限数值）
