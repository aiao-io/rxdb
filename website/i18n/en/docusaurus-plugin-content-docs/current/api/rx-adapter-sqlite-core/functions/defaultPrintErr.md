# defaultPrintErr()

```ts
function defaultPrintErr(msg): void;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L45)

默认 `printErr` 实现：过滤掉已知噪音后转发到 `console.error`。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `msg`     | `string` |

## Returns

`void`
