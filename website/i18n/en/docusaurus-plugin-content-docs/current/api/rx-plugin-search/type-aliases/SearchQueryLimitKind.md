# SearchQueryLimitKind

```ts
type SearchQueryLimitKind = 'queryLength' | 'tokenCount' | 'tokenLength';
```

Defined in: [packages/rx-plugin-search/src/types.ts:176](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/types.ts#L176)

查询编译预算超限；不会执行 SQL，可通过 error$ 观察并由调用方提示用户缩短输入。
