# convertSwitchResultToSql()

```ts
function convertSwitchResultToSql(adapter, actions, options?): Promise<SwitchVersionSqlResult>;
```

Defined in: [rxio-adapter-sqlite-core/src/version/switch-result.utils.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/version/switch-result.utils.ts#L181)

## Parameters

| Parameter  | Type                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `actions`  | [`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)                    |
| `options?` | `SwitchSqlOptions`                                                                        |

## Returns

`Promise`&lt;[`SwitchVersionSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md)&gt;
