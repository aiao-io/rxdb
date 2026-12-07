# ShellHost

Defined in: [shell/types.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shell/types.ts#L19)

外壳依赖的浏览器宿主，缺省取全局对象；SSR 与测试可以不提供。

## Properties

### document? \{#document\}

```ts
readonly document?: Document;
```

Defined in: [shell/types.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shell/types.ts#L23)

文档：根节点样式、标题、全屏。

---

### window? \{#window\}

```ts
readonly window?: Window;
```

Defined in: [shell/types.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shell/types.ts#L21)

窗口：键盘、存储事件、媒体查询、`navigator`。
