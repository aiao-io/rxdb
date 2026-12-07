# execute_switch_actions()

```ts
function execute_switch_actions(adapter, switchAction, disableTriggers?, localChanges?): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/version/execute\_switch\_actions.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/version/execute_switch_actions.ts#L83)

执行 SwitchVersionSqlResult 中的 SQL 操作并发送事件

## Parameters

| Parameter          | Type                                                                                           | Default value | Description                                             |
| ------------------ | ---------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------- |
| `adapter`          | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)      | `undefined`   | SQLite adapter 实例                                     |
| `switchAction`     | [`SwitchVersionSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md) | `undefined`   | 已转换的 SQL 操作集合                                   |
| `disableTriggers?` | `boolean`                                                                                      | `false`       | 是否禁用触发器（用于 pull 等操作，避免创建 RxDBChange） |
| `localChanges?`    | `Omit`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `"id"`&gt;[]                        | `undefined`   | pull 场景下需要记录到 RxDBChange 表的变更               |

## Returns

`Promise`&lt;`void`&gt;
