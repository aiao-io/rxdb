# buildListViewTableOptions()

```ts
function buildListViewTableOptions(state, columns, i18n?): Partial<ListTableConstructorOptions>;
```

Defined in: [rxio-model/src/entity-list/list-view.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-list/list-view.ts#L103)

构造可折叠分组及已加载记录计数，不将当前页计数冒充全量统计。

## Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `state`   | [`ListViewState`](/api/rxio-model/interfaces/ListViewState.md) |
| `columns` | readonly `ColumnDefine`[]                                      |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md)         |

## Returns

`Partial`&lt;`ListTableConstructorOptions`&gt;
