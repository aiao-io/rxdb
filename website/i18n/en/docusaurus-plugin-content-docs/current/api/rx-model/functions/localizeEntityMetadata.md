# localizeEntityMetadata()

```ts
function localizeEntityMetadata(metadata, i18n?): EntityMetadata;
```

Defined in: [packages/rx-model/src/localized-metadata.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/localized-metadata.ts#L29)

克隆显示元数据并解析实体、属性与关系文案，原实体声明及存储合同保持不变。

## Parameters

| Parameter  | Type                                                       | Description              |
| ---------- | ---------------------------------------------------------- | ------------------------ |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 数据库声明的实体元数据。 |
| `i18n?`    | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)       | 可检视目录的组件运行时。 |

## Returns

[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)

显示名已本地化的元数据；没有命中文案时保留原引用。

## Remarks

目录位于 rx-model，键为 entity.namespace.name.displayName、property.field 或 relation.field。
