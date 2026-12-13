# buildTableOptions()

```ts
function buildTableOptions(records, columns, isDarkMode, options?): ListTableConstructorOptions;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-factory.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-factory.ts#L71)

构建 ListTable 初始化选项

## Parameters

| Parameter    | Type                                                                   | Description                    |
| ------------ | ---------------------------------------------------------------------- | ------------------------------ |
| `records`    | [`EntityTableRecord`](/api/rx-model/interfaces/EntityTableRecord.md)[] | 表格行数据                     |
| `columns`    | `ColumnsDefine` \| `undefined`                                         | 列定义                         |
| `isDarkMode` | `boolean`                                                              | 是否暗色主题                   |
| `options?`   | `Partial`&lt;`ListTableConstructorOptions`&gt;                         | 额外选项（可选），覆盖默认配置 |

## Returns

`ListTableConstructorOptions`

ListTable 构造选项
