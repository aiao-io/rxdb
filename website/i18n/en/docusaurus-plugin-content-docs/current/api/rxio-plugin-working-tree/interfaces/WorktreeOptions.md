# WorktreeOptions

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-options.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-options.ts#L20)

只读检出位的选项。

## Properties

### adapter \{#adapter\}

```ts
readonly adapter: AdapterFactory;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-options.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-options.ts#L22)

快照库的适配器工厂，见 [WorktreeAdapterFactory](/api/rxio-plugin-working-tree/type-aliases/WorktreeAdapterFactory.md)

---

### plugins? \{#plugins\}

```ts
readonly plugins?: readonly Plugin[];
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-options.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-options.ts#L30)

装到快照实例上的读侧插件（如树、图）。

#### Remarks

生成实体类的插件要与主实例一致，否则它生成的表在快照实例上没有对应的类，打开时报 `incomplete_entities`。
不要装写侧插件（历史、同步、workspace、工作树、storage、搜索）：只读实例上它们无事可做，有的还要写库。
