# dispatch_switch_events()

```ts
function dispatch_switch_events(adapter, switchAction, tableSet?): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/version/execute\_switch\_actions.ts:136](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/version/execute_switch_actions.ts#L136)

发送 switch 操作对应的本地事件

## Parameters

| Parameter      | Type                                                                                           | Default value      | Description                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| `adapter`      | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)      | `undefined`        | SQLite 适配器                                                                       |
| `switchAction` | [`SwitchVersionSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md) | `undefined`        | 已执行的切换 SQL                                                                    |
| `tableSet?`    | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                                    | `adapter.tableSet` | 这批写落在哪套表上，缺省是派发时本实例挂的那套；事件按它打上表集标记（US-314 B2.3） |

## Returns

`Promise`&lt;`void`&gt;
