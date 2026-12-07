# SearchQueryLimitKind

```ts
type SearchQueryLimitKind = 'queryLength' | 'tokenCount' | 'tokenLength';
```

Defined in: [rxio-plugin-search/src/types.ts:176](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/types.ts#L176)

查询编译预算超限；不会执行 SQL，可通过 error$ 观察并由调用方提示用户缩短输入。
