# ROW_SERIES_COL_OFFSET

```ts
const ROW_SERIES_COL_OFFSET: 1 = 1;
```

Defined in: [rxio-model/src/entity-table/vtable/vtable-compat.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/vtable-compat.ts#L15)

VTable rowSeriesNumber 列占据 col=0，数据列从 col=1 开始。
将 VTable 列索引映射到 columns 数组索引时需减此偏移。
