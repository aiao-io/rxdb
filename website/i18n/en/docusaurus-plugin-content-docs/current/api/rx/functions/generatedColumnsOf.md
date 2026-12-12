# generatedColumnsOf()

```ts
function generatedColumnsOf(metadata): readonly EntityGeneratedColumnMetadataOptions[];
```

Defined in: [rx/src/entity/generated-column.ts:32](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/generated-column.ts#L32)

读取生效的只读生成列声明；原型链合并由元数据规范化负责。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

readonly [`EntityGeneratedColumnMetadataOptions`](/api/rx/interfaces/EntityGeneratedColumnMetadataOptions.md)[]
