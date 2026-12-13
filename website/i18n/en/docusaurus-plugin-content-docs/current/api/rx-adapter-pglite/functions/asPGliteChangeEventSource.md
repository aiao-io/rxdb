# asPGliteChangeEventSource()

```ts
function asPGliteChangeEventSource(client): PGliteChangeEventSource | undefined;
```

Defined in: [rx-adapter-pglite/src/PGliteClient.ts:365](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/PGliteClient.ts#L365)

把客户端窄化为变更事件源；不具备该能力时返回 `undefined`。

## Parameters

| Parameter | Type                                                                  | Description        |
| --------- | --------------------------------------------------------------------- | ------------------ |
| `client`  | [`IPGliteClient`](/api/rx-adapter-pglite/interfaces/IPGliteClient.md) | 任意 PGlite 客户端 |

## Returns

\| [`PGliteChangeEventSource`](/api/rx-adapter-pglite/interfaces/PGliteChangeEventSource.md)
\| `undefined`

变更事件源，或 `undefined`
