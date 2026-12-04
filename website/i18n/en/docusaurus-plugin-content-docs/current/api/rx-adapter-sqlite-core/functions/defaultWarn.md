# defaultWarn()

```ts
function defaultWarn(...args): void;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:51](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L51)

默认 warn 实现：过滤掉已知噪音后转发到 `console.warn`。

## Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

## Returns

`void`
