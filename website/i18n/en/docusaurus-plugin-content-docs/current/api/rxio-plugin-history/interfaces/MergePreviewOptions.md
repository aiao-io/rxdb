# MergePreviewOptions

Defined in: [rxio-plugin-history/src/branch-compare.ts:126](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/branch-compare.ts#L126)

`VersionManager.previewMerge()` 的选项。

## Properties

### strategy? \{#strategy\}

```ts
readonly strategy?: MergeStrategy;
```

Defined in: [rxio-plugin-history/src/branch-compare.ts:132](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-history/src/branch-compare.ts#L132)

按哪种策略预览；逐条合并保留会删除目标现存实体的源分支幽灵操作

#### Default Value

`'squash'`
