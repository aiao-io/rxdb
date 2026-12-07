# MergePreviewOptions

Defined in: [rxio-plugin-history/src/branch-compare.ts:126](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L126)

`VersionManager.previewMerge()` 的选项。

## Properties

### strategy? \{#strategy\}

```ts
readonly strategy?: MergeStrategy;
```

Defined in: [rxio-plugin-history/src/branch-compare.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L132)

按哪种策略预览；逐条合并保留会删除目标现存实体的源分支幽灵操作

#### Default Value

`'squash'`
