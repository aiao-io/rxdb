# localizeEntityMetadata()

```ts
function localizeEntityMetadata(metadata, i18n?): EntityMetadata;
```

Defined in: [rxio-model/dist/localized-metadata.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/localized-metadata.d.ts#L11)

克隆显示元数据并解析实体、属性与关系文案，原实体声明及存储合同保持不变。

## Parameters

| Parameter  | Type                                                           | Description              |
| ---------- | -------------------------------------------------------------- | ------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)   | 数据库声明的实体元数据。 |
| `i18n?`    | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md) | 可检视目录的组件运行时。 |

## Returns

[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)

显示名已本地化的元数据；没有命中文案时保留原引用。

## Remarks

目录位于 rxio-model，键为 entity.namespace.name.displayName、property.field 或 relation.field。
