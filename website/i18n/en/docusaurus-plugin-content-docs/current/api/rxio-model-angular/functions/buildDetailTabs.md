# buildDetailTabs()

```ts
function buildDetailTabs(metadata, i18n?): DetailTab[];
```

Defined in: [rxio-model/dist/entity-detail/detail-tabs.d.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-detail/detail-tabs.d.ts#L10)

根据实体元数据构建详情页标签列表

## Parameters

| Parameter  | Type                                                           | Description |
| ---------- | -------------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)   | 实体元数据  |
| `i18n?`    | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md) | -           |

## Returns

[`DetailTab`](/api/rxio-model-angular/type-aliases/DetailTab.md)[]

详情页标签配置列表

## Remarks

基本信息表单标签固定排在首位，其后为每个一对多 / 多对多关系生成一个表格标签
