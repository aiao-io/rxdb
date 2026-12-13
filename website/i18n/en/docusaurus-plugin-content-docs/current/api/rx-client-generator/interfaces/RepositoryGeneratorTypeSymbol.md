# RepositoryGeneratorTypeSymbol

Defined in: [packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts#L50)

生成器自报的一个顶层类型名。

## Properties

### exported? \{#exported\}

```ts
readonly exported?: boolean;
```

Defined in: [packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts#L54)

是否被 `index.d.ts` 再导出；split 模式下导出名另占一个作用域。

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-client-generator/src/generators/RepositoryGenerator.interface.ts#L52)

类型名，例如 `FolderTreeRuleGroup`。
