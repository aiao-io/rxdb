# convertSwitchResultToSql()

```ts
function convertSwitchResultToSql(adapter, actions, options?): Promise<SwitchVersionSqlResult>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/version/switch-result.utils.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/version/switch-result.utils.ts#L181)

## Parameters

| Parameter  | Type                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------- |
| `adapter`  | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) |
| `actions`  | [`SwitchVersionActions`](/api/rx/interfaces/SwitchVersionActions.md)                        |
| `options?` | `SwitchSqlOptions`                                                                          |

## Returns

`Promise`&lt;[`SwitchVersionSqlResult`](/api/rx-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md)&gt;
