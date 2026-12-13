# validateExtWrite()

```ts
function validateExtWrite(defs, appliesTo, ext, mode): void;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ext-attr.ts:173](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ext-attr.ts#L173)

写入期扩展属性校验（US-519 AC#1 / #2 / #5 / #6）。

## Parameters

| Parameter   | Type                                                                    | Description                                                            |
| ----------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `defs`      | [`ExtAttrDefShape`](/api/rx-plugin-bom/interfaces/ExtAttrDefShape.md)[] | attr_def 声明（可含多个 appliesTo；本函数只取与 appliesTo 匹配的声明） |
| `appliesTo` | `string`                                                                | 本次写入的目标作用域（item / bom_header / bom_line_occurrence）        |
| `ext`       | `Record`&lt;`string`, `unknown`&gt;                                     | 扩展属性对象（键为属性 code）                                          |
| `mode`      | [`ExtWriteMode`](/api/rx-plugin-bom/type-aliases/ExtWriteMode.md)       | create / update-complete 强制必填；update-partial 不触碰扩展属性不强制 |

## Returns

`void`

## Throws

BomExtAttrError - 枚举违约（点名字段与合法取值）、作用域越界（点名未声明的 key）、
dataType 不符、create / update-complete 缺必填字段（点名缺失字段）
