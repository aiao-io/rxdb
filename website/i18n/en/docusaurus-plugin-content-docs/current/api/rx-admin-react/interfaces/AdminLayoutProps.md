# AdminLayoutProps

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:15](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L15)

[AdminLayout](/api/rx-admin-react/functions/AdminLayout.md) 的属性。

## Properties

### brandIcon? \{#brandicon\}

```ts
readonly brandIcon?: ReactNode;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:25](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L25)

品牌图标（没有 Logo 图片时显示）。

---

### children \{#children\}

```ts
readonly children: ReactNode;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:21](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L21)

路由出口。

---

### headerEnd? \{#headerend\}

```ts
readonly headerEnd?: ReactNode;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:31](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L31)

顶栏部件区之后的扩展内容。

---

### headerStart? \{#headerstart\}

```ts
readonly headerStart?: ReactNode;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:29](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L29)

顶栏部件区之前的扩展内容。

---

### menu \{#menu\}

```ts
readonly menu: readonly MenuNode<ReactNode>[];
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:17](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L17)

导航菜单。

---

### navigating? \{#navigating\}

```ts
readonly navigating?: boolean;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:23](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L23)

导航进行中（懒加载路由、loader），驱动顶部进度条与加载遮罩。

---

### renderMenuExtra? \{#rendermenuextra\}

```ts
readonly renderMenuExtra?: RenderMenuExtra;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:27](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L27)

菜单项右侧附加内容，如数量徽标。

---

### url \{#url\}

```ts
readonly url: string;
```

Defined in: [rx-admin-react/src/layout/admin-layout.tsx:19](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin-react/src/layout/admin-layout.tsx#L19)

当前路由地址（路径 + 查询串），路由变化时外壳据此同步页签、标题与面包屑。
