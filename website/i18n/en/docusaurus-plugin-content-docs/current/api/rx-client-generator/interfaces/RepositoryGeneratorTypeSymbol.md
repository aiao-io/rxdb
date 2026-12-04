# RepositoryGeneratorTypeSymbol

Defined in: [generators/RepositoryGenerator.interface.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/generators/RepositoryGenerator.interface.ts#L50)

生成器自报的一个顶层类型名。

## Properties

### exported? \{#exported\}

```ts
readonly exported?: boolean;
```

Defined in: [generators/RepositoryGenerator.interface.ts:54](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/generators/RepositoryGenerator.interface.ts#L54)

是否被 `index.d.ts` 再导出；split 模式下导出名另占一个作用域。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [generators/RepositoryGenerator.interface.ts:52](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/generators/RepositoryGenerator.interface.ts#L52)

类型名，例如 `FolderTreeRuleGroup`。
