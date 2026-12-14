# filterByAttr()

```ts
function filterByAttr(adapter, appliesTo, filters): Promise<Record<string, unknown>[]>;
```

Defined in: [rx-plugin-bom/src/resolve/ext-attr.ts:426](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/ext-attr.ts#L426)

在同一快照内读取属性声明并执行过滤，未知属性或类型错误直接拒绝。

## Parameters

| Parameter   | Type                                                                            |
| ----------- | ------------------------------------------------------------------------------- |
| `adapter`   | `BomLocalAdapter`                                                               |
| `appliesTo` | `"bom_line_occurrence"` \| `"bom_header"` \| `"item"`                           |
| `filters`   | [`ExtAttrQueryFilter`](/api/rx-plugin-bom/type-aliases/ExtAttrQueryFilter.md)[] |

## Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;[]&gt;
