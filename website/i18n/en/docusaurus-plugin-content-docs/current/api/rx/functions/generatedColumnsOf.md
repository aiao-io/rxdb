# generatedColumnsOf()

```ts
function generatedColumnsOf(metadata): readonly EntityGeneratedColumnMetadataOptions[];
```

Defined in: [packages/rx/src/entity/generated-column.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/generated-column.ts#L32)

读取生效的只读生成列声明；原型链合并由元数据规范化负责。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

readonly [`EntityGeneratedColumnMetadataOptions`](/api/rx/interfaces/EntityGeneratedColumnMetadataOptions.md)[]
