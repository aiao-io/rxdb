---
sidebar_label: 'MenuNode⟨TIcon⟩'
---

# MenuNode`<TIcon>`

Defined in: [rx-admin/src/layout/menu.ts:4](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L4)

导航菜单节点。

## Type Parameters

| Type Parameter                            | Default type |
| ----------------------------------------- | ------------ |
| <a id="type-parameter-ticon"></a> `TIcon` | `unknown`    |

## Properties

### children? \{#children\}

```ts
readonly children?: readonly MenuNode<TIcon>[];
```

Defined in: [rx-admin/src/layout/menu.ts:14](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L14)

子节点。

---

### expanded? \{#expanded\}

```ts
readonly expanded?: boolean;
```

Defined in: [rx-admin/src/layout/menu.ts:16](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L16)

分组初始是否展开；当前页所在分组总是展开。

---

### icon? \{#icon\}

```ts
readonly icon?: TIcon;
```

Defined in: [rx-admin/src/layout/menu.ts:10](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L10)

图标，类型由三端绑定决定（React 节点、Vue 组件、Angular 图标名等）。

---

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [rx-admin/src/layout/menu.ts:6](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L6)

唯一标识。

---

### label \{#label\}

```ts
readonly label: string;
```

Defined in: [rx-admin/src/layout/menu.ts:8](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L8)

显示文本。

---

### route? \{#route\}

```ts
readonly route?: string;
```

Defined in: [rx-admin/src/layout/menu.ts:12](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L12)

路由地址；纯分组节点没有。

---

### testId? \{#testid\}

```ts
readonly testId?: string;
```

Defined in: [rx-admin/src/layout/menu.ts:18](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/menu.ts#L18)

测试标识，渲染为 `data-testid`。
