# createListTable()

```ts
function createListTable(container, records, columns, isDarkMode, options?, i18n?): ListTableAll;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-factory.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-factory.d.ts#L36)

创建 VTable ListTable 实例

## Parameters

| Parameter    | Type                                                                             | Description                    |
| ------------ | -------------------------------------------------------------------------------- | ------------------------------ |
| `container`  | `HTMLElement`                                                                    | 挂载容器元素                   |
| `records`    | [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md)[] | 表格行数据                     |
| `columns`    | `ColumnsDefine` \| `undefined`                                                   | 列定义                         |
| `isDarkMode` | `boolean`                                                                        | 是否暗色主题                   |
| `options?`   | `Partial`&lt;`ListTableConstructorOptions`&gt;                                   | 额外选项（可选），覆盖默认配置 |
| `i18n?`      | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)                   | -                              |

## Returns

`ListTableAll`

已注册基础编辑器的 ListTable 实例；接键盘焦点的隐藏输入框已补上可读名
