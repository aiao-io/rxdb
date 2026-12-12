# MergePreviewOptions

Defined in: [rx-plugin-history/src/branch-compare.ts:126](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-history/src/branch-compare.ts#L126)

`VersionManager.previewMerge()` 的选项。

## Properties

### strategy? \{#strategy\}

```ts
readonly strategy?: MergeStrategy;
```

Defined in: [rx-plugin-history/src/branch-compare.ts:132](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-history/src/branch-compare.ts#L132)

按哪种策略预览；逐条合并保留会删除目标现存实体的源分支幽灵操作

#### Default Value

`'squash'`
