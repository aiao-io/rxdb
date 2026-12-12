# ShellUiState

Defined in: [rx-admin/src/layout/ui-state.ts:4](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L4)

外壳的瞬时界面状态，不持久化。

## Properties

### drawerOpen \{#draweropen\}

```ts
readonly drawerOpen: boolean;
```

Defined in: [rx-admin/src/layout/ui-state.ts:6](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L6)

移动端侧栏抽屉是否打开。

---

### hoverExpanded \{#hoverexpanded\}

```ts
readonly hoverExpanded: boolean;
```

Defined in: [rx-admin/src/layout/ui-state.ts:8](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L8)

折叠的侧栏是否因悬停而临时展开。

---

### maximized \{#maximized\}

```ts
readonly maximized: boolean;
```

Defined in: [rx-admin/src/layout/ui-state.ts:10](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L10)

内容最大化。

---

### navigating \{#navigating\}

```ts
readonly navigating: boolean;
```

Defined in: [rx-admin/src/layout/ui-state.ts:16](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L16)

路由导航进行中（驱动顶部进度条与加载遮罩）。

---

### preferencesOpen \{#preferencesopen\}

```ts
readonly preferencesOpen: boolean;
```

Defined in: [rx-admin/src/layout/ui-state.ts:12](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L12)

偏好抽屉是否打开。

---

### refreshKey \{#refreshkey\}

```ts
readonly refreshKey: number;
```

Defined in: [rx-admin/src/layout/ui-state.ts:14](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/layout/ui-state.ts#L14)

页面刷新计数：作为内容区的 key，变化即重建当前页面。
