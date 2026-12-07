# RepositoryGeneratorTypeSymbol

Defined in: [generators/RepositoryGenerator.interface.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/generators/RepositoryGenerator.interface.ts#L50)

生成器自报的一个顶层类型名。

## Properties

### exported? \{#exported\}

```ts
readonly exported?: boolean;
```

Defined in: [generators/RepositoryGenerator.interface.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/generators/RepositoryGenerator.interface.ts#L54)

是否被 `index.d.ts` 再导出；split 模式下导出名另占一个作用域。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [generators/RepositoryGenerator.interface.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/generators/RepositoryGenerator.interface.ts#L52)

类型名，例如 `FolderTreeRuleGroup`。
