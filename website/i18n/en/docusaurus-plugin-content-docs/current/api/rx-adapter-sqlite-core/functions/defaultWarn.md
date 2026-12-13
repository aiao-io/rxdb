# defaultWarn()

```ts
function defaultWarn(...args): void;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L51)

默认 warn 实现：过滤掉已知噪音后转发到 `console.warn`。

## Parameters

| Parameter | Type        |
| --------- | ----------- |
| ...`args` | `unknown`[] |

## Returns

`void`
