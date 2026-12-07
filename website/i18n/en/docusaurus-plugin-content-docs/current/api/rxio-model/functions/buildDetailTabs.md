# buildDetailTabs()

```ts
function buildDetailTabs(metadata, i18n?): DetailTab[];
```

Defined in: [rxio-model/src/entity-detail/detail-tabs.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-detail/detail-tabs.ts#L18)

根据实体元数据构建详情页标签列表

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `i18n?`    | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md)       | -           |

## Returns

[`DetailTab`](/api/rxio-model/type-aliases/DetailTab.md)[]

详情页标签配置列表

## Remarks

基本信息表单标签固定排在首位，其后为每个一对多 / 多对多关系生成一个表格标签
