# CommitPatchColumn

```ts
type CommitPatchColumn = 'patch' | 'inversePatch';
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-codec.ts:106](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-codec.ts#L106)

承载变更内容的两列，两者同权：反向数据泄漏与正向数据泄漏是同一件事。
