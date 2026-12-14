# TruncationReason

```ts
type TruncationReason = 'depth' | 'expansions' | 'paths' | 'cancelled';
```

Defined in: [rx-plugin-bom/src/types.ts:163](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/types.ts#L163)

展开 / 反查的截断原因（US-510 AC#1/#10）：深度、展开数、返回路径数任一触顶，或调用方取消。
