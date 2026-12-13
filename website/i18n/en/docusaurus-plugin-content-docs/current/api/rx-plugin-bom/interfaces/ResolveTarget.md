# ResolveTarget

Defined in: [packages/rx-plugin-bom/src/resolve/resolver.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolver.ts#L13)

解析目标：按时点选择父修订，或显式指定修订。

## Properties

### parentItemId? \{#parentitemid\}

```ts
parentItemId?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolver.ts:15](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolver.ts#L15)

按评估日取该物料已发布的最新修订（US-508 AC#6）。

---

### parentRevisionId? \{#parentrevisionid\}

```ts
parentRevisionId?: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/resolver.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/resolver.ts#L17)

显式指定父修订。
