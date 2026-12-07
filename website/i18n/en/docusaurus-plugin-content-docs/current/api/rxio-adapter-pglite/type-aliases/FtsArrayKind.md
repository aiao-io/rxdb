# FtsArrayKind

```ts
type FtsArrayKind = 'text[]' | 'jsonb';
```

Defined in: [rxio-adapter-pglite/src/fts/types.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/fts/types.ts#L18)

数组列的**物理**存储形态。

适配器对 `PropertyType.stringArray` 生成的是原生 `text[]`
（见 `rxDBColumnTypeToPGliteType`），因此默认值就是 `'text[]'`。
只有调用方自己把列建成 JSONB 时才需要显式指定 `'jsonb'`（PGL-007）。
