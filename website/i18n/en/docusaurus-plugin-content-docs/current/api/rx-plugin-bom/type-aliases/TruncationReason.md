# TruncationReason

```ts
type TruncationReason = 'depth' | 'expansions' | 'paths' | 'cancelled';
```

Defined in: [packages/rx-plugin-bom/src/types.ts:163](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/types.ts#L163)

展开 / 反查的截断原因（US-510 AC#1/#10）：深度、展开数、返回路径数任一触顶，或调用方取消。
