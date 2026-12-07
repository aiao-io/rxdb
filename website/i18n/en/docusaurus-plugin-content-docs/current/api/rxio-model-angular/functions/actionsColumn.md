# actionsColumn()

```ts
function actionsColumn(title, deleteLabel, canDelete, viewLabel?): ColumnDefine;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L192)

操作列：可选包含查看（view）和删除按钮

## Parameters

| Parameter     | Type                                                                                     | Description                                                                       |
| ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `title`       | `string`                                                                                 | 列标题                                                                            |
| `deleteLabel` | `string`                                                                                 | 删除按钮文案                                                                      |
| `canDelete`   | [`RecordDeletePredicate`](/api/rxio-model-angular/type-aliases/RecordDeletePredicate.md) | 逐行判定是否出删除按钮；与行是否只读无关（`update: 'system'` 的实体行只读仍可删） |
| `viewLabel?`  | `string`                                                                                 | 查看按钮文案（可选，不传则只显示删除按钮，不可删的行因此无图标）                  |

## Returns

`ColumnDefine`

操作列定义（不承载实体数据，带列级只读标记，粘贴 / 清空不写入）
