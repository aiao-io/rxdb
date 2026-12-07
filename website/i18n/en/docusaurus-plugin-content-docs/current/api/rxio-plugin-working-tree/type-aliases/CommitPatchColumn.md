# CommitPatchColumn

```ts
type CommitPatchColumn = 'patch' | 'inversePatch';
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-codec.ts:106](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-codec.ts#L106)

承载变更内容的两列，两者同权：反向数据泄漏与正向数据泄漏是同一件事。
