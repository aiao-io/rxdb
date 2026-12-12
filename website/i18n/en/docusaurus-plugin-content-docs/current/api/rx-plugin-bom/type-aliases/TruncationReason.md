# TruncationReason

```ts
type TruncationReason = 'depth' | 'expansions' | 'paths' | 'cancelled';
```

Defined in: [rx-plugin-bom/src/types.ts:163](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/types.ts#L163)

展开 / 反查的截断原因（US-510 AC#1/#10）：深度、展开数、返回路径数任一触顶，或调用方取消。
