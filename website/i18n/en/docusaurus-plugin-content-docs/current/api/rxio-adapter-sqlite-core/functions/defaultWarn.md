# defaultWarn()

```ts
function defaultWarn(...args): void;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L51)

默认 warn 实现：过滤掉已知噪音后转发到 `console.warn`。

## Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

## Returns

`void`
