# asPGliteChangeEventSource()

```ts
function asPGliteChangeEventSource(client): PGliteChangeEventSource | undefined;
```

Defined in: [rxio-adapter-pglite/src/PGliteClient.ts:365](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/PGliteClient.ts#L365)

把客户端窄化为变更事件源；不具备该能力时返回 `undefined`。

## Parameters

| Parameter | Type                                                                    | Description        |
| --------- | ----------------------------------------------------------------------- | ------------------ |
| `client`  | [`IPGliteClient`](/api/rxio-adapter-pglite/interfaces/IPGliteClient.md) | 任意 PGlite 客户端 |

## Returns

\| [`PGliteChangeEventSource`](/api/rxio-adapter-pglite/interfaces/PGliteChangeEventSource.md)
\| `undefined`

变更事件源，或 `undefined`
