# defaultPrintErr()

```ts
function defaultPrintErr(msg): void;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L45)

默认 `printErr` 实现：过滤掉已知噪音后转发到 `console.error`。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `msg`     | `string` |

## Returns

`void`
