# WorkingTreePatch

```ts
type WorkingTreePatch = Readonly<Record<string, unknown>> | null;
```

Defined in: [rx-plugin-working-tree/src/working-tree/write-entry.ts:24](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/write-entry.ts#L24)

字段级 patch；`null` 表示「这一侧没有值」（insert 的逆、delete 的正向）。
