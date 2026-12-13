# convertSwitchResultToSql()

```ts
function convertSwitchResultToSql(adapter, actions, options?): Promise<SwitchVersionSqlResult>;
```

Defined in: [rx-adapter-sqlite-core/src/version/switch-result.utils.ts:181](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/version/switch-result.utils.ts#L181)

## Parameters

| Parameter  | Type                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `actions`  | [`SwitchVersionActions`](/api/rx/interfaces/SwitchVersionActions.md)                    |
| `options?` | `SwitchSqlOptions`                                                                      |

## Returns

`Promise`&lt;[`SwitchVersionSqlResult`](/api/rx-adapter-sqlite-core/interfaces/SwitchVersionSqlResult.md)&gt;
