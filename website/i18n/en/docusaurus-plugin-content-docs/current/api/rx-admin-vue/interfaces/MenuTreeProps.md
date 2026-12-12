# MenuTreeProps

Defined in: [rx-admin-vue/src/types.ts:40](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-vue/src/types.ts#L40)

[MenuTree](/api/rx-admin-vue/variables/AdminShellProvider.md) 的属性；菜单项右侧附加内容走 `extra` 插槽。

## Properties

### nodes \{#nodes\}

```ts
readonly nodes: readonly MenuNode<Component>[];
```

Defined in: [rx-admin-vue/src/types.ts:42](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-vue/src/types.ts#L42)

菜单树。

---

### rail \{#rail\}

```ts
readonly rail: boolean;
```

Defined in: [rx-admin-vue/src/types.ts:44](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-vue/src/types.ts#L44)

折叠为图标轨（只渲染叶子的图标）。
