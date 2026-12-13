# WorkingTreePatch

```ts
type WorkingTreePatch = Readonly<Record<string, unknown>> | null;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/write-entry.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/write-entry.ts#L24)

字段级 patch；`null` 表示「这一侧没有值」（insert 的逆、delete 的正向）。
