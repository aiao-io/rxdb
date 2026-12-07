# keep_table_set_actions()

```ts
function keep_table_set_actions(rxdb, actions, tableSet): SwitchVersionActions;
```

Defined in: [rxio-plugin-history/src/table-set-scope.ts:52](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/table-set-scope.ts#L52)

**`Internal`**

增量只留这套表管的实体，判定见 table\_set\_scope。

## Parameters

| Parameter  | Type                                                                   | Description        |
| ---------- | ---------------------------------------------------------------------- | ------------------ |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                    | 实例               |
| `actions`  | [`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md) | 切分支或播种的增量 |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)            | 要落进去的那套表   |

## Returns

[`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)

主表集原样返回；影子表集只含成员实体
