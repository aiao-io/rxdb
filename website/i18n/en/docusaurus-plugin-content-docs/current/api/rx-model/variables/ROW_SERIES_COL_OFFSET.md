# ROW_SERIES_COL_OFFSET

```ts
const ROW_SERIES_COL_OFFSET: 1 = 1;
```

Defined in: [packages/rx-model/src/entity-table/vtable/vtable-compat.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/vtable-compat.ts#L15)

VTable rowSeriesNumber 列占据 col=0，数据列从 col=1 开始。
将 VTable 列索引映射到 columns 数组索引时需减此偏移。
