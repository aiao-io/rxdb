# defaultPrintErr()

```ts
function defaultPrintErr(msg): void;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:45](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L45)

默认 `printErr` 实现：过滤掉已知噪音后转发到 `console.error`。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `msg`     | `string` |

## Returns

`void`
