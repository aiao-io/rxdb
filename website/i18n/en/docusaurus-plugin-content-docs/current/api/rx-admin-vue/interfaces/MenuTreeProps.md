# MenuTreeProps

Defined in: [packages/rx-admin-vue/src/types.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-vue/src/types.ts#L53)

[MenuTree](/api/rx-admin-vue/variables/AdminShellProvider.md) 的属性；菜单项右侧附加内容走 `extra` 插槽。

## Properties

### nodes \{#nodes\}

```ts
readonly nodes: readonly MenuNode<Component>[];
```

Defined in: [packages/rx-admin-vue/src/types.ts:55](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-vue/src/types.ts#L55)

菜单树。

---

### rail \{#rail\}

```ts
readonly rail: boolean;
```

Defined in: [packages/rx-admin-vue/src/types.ts:57](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin-vue/src/types.ts#L57)

折叠为图标轨（只渲染叶子的图标）。
