# AdminLayoutProps

Defined in: [types.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L15)

[AdminLayout](/api/rxio-admin-vue/variables/AdminShellProvider.md) 的属性；路由出口是默认插槽，其余扩展点见插槽签名。

## Properties

### menu \{#menu\}

```ts
readonly menu: readonly MenuNode<Component>[];
```

Defined in: [types.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L17)

导航菜单。

---

### navigating? \{#navigating\}

```ts
readonly navigating?: boolean;
```

Defined in: [types.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L21)

导航进行中（懒加载路由、loader），驱动顶部进度条与加载遮罩。

---

### url \{#url\}

```ts
readonly url: string;
```

Defined in: [types.ts:19](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L19)

当前路由地址（路径 + 查询串），路由变化时外壳据此同步页签、标题与面包屑。
