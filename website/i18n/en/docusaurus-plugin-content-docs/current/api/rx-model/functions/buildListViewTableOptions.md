# buildListViewTableOptions()

```ts
function buildListViewTableOptions(state, columns, i18n?): Partial<ListTableConstructorOptions>;
```

Defined in: [rx-model/src/entity-list/list-view.ts:103](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-list/list-view.ts#L103)

构造可折叠分组及已加载记录计数，不将当前页计数冒充全量统计。

## Parameters

| Parameter | Type                                                         |
| --------- | ------------------------------------------------------------ |
| `state`   | [`ListViewState`](/api/rx-model/interfaces/ListViewState.md) |
| `columns` | readonly `ColumnDefine`[]                                    |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)         |

## Returns

`Partial`&lt;`ListTableConstructorOptions`&gt;
