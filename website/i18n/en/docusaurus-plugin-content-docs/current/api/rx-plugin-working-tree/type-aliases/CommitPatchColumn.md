# CommitPatchColumn

```ts
type CommitPatchColumn = 'patch' | 'inversePatch';
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-codec.ts:106](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-codec.ts#L106)

承载变更内容的两列，两者同权：反向数据泄漏与正向数据泄漏是同一件事。
