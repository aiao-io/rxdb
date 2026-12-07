# requireBoardId()

```ts
function requireBoardId(ctx): `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/src/host-context.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/host-context.ts#L31)

取当前板 id：无板时报 `board_not_found`。

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `ctx`     | [`BoardHostContext`](/api/rxio-plugin-board/interfaces/BoardHostContext.md) |

## Returns

`` `${string}-${string}-${string}-${string}-${string}` ``
