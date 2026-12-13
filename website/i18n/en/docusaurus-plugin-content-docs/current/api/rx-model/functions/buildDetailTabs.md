# buildDetailTabs()

```ts
function buildDetailTabs(metadata, i18n?): DetailTab[];
```

Defined in: [packages/rx-model/src/entity-detail/detail-tabs.ts:18](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/detail-tabs.ts#L18)

根据实体元数据构建详情页标签列表

## Parameters

| Parameter  | Type                                                       | Description |
| ---------- | ---------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |
| `i18n?`    | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)       | -           |

## Returns

[`DetailTab`](/api/rx-model/type-aliases/DetailTab.md)[]

详情页标签配置列表

## Remarks

基本信息表单标签固定排在首位，其后为每个一对多 / 多对多关系生成一个表格标签
