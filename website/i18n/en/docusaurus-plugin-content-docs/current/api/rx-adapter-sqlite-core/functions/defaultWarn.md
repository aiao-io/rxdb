# defaultWarn()

```ts
function defaultWarn(...args): void;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:51](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L51)

默认 warn 实现：过滤掉已知噪音后转发到 `console.warn`。

## Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

## Returns

`void`
