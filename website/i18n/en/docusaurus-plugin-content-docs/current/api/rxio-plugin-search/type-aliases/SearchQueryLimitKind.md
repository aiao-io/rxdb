# SearchQueryLimitKind

```ts
type SearchQueryLimitKind = 'queryLength' | 'tokenCount' | 'tokenLength';
```

Defined in: [rxio-plugin-search/src/types.ts:176](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/types.ts#L176)

查询编译预算超限；不会执行 SQL，可通过 error$ 观察并由调用方提示用户缩短输入。
