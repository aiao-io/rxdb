# buildTableOptions()

```ts
function buildTableOptions(records, columns, isDarkMode, options?): ListTableConstructorOptions;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-factory.d.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-factory.d.ts#L25)

构建 ListTable 初始化选项

## Parameters

| Parameter    | Type                                                                             | Description                    |
| ------------ | -------------------------------------------------------------------------------- | ------------------------------ |
| `records`    | [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md)[] | 表格行数据                     |
| `columns`    | `ColumnsDefine` \| `undefined`                                                   | 列定义                         |
| `isDarkMode` | `boolean`                                                                        | 是否暗色主题                   |
| `options?`   | `Partial`&lt;`ListTableConstructorOptions`&gt;                                   | 额外选项（可选），覆盖默认配置 |

## Returns

`ListTableConstructorOptions`

ListTable 构造选项
