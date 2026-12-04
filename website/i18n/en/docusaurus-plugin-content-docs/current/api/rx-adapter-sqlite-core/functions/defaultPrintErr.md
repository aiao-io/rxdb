# defaultPrintErr()

```ts
function defaultPrintErr(msg): void;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:45](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L45)

默认 `printErr` 实现：过滤掉已知噪音后转发到 `console.error`。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `msg`     | `string` |

## Returns

`void`
