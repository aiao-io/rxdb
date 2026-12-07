# WorkingTreePatch

```ts
type WorkingTreePatch = Readonly<Record<string, unknown>> | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/write-entry.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/write-entry.ts#L24)

字段级 patch；`null` 表示「这一侧没有值」（insert 的逆、delete 的正向）。
