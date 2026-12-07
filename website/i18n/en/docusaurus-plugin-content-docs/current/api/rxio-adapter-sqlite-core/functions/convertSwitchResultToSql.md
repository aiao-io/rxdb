# convertSwitchResultToSql()

```ts
function convertSwitchResultToSql(adapter, actions, options?): Promise<SwitchVersionSqlResult>;
```

Defined in: [rxio-adapter-sqlite-core/src/version/switch-result.utils.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/version/switch-result.utils.ts#L181)

## Parameters

| Parameter  | Type                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `actions`  | [`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)                    |
| `options?` | `SwitchSqlOptions`                                                                        |

## Returns

`Promise`&lt;[`SwitchVersionSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md)&gt;
