# ShellHost

Defined in: [packages/rx-admin/src/shell/types.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/types.ts#L20)

外壳依赖的浏览器宿主，缺省取全局对象；SSR 与测试可以不提供。

## Properties

### document? \{#document\}

```ts
readonly document?: Document;
```

Defined in: [packages/rx-admin/src/shell/types.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/types.ts#L24)

文档：根节点样式、标题、全屏。

---

### window? \{#window\}

```ts
readonly window?: Window;
```

Defined in: [packages/rx-admin/src/shell/types.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/shell/types.ts#L22)

窗口：键盘、存储事件、媒体查询、`navigator`。
