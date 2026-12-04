# TabItem

Defined in: [tabs/tabs-ops.ts:2](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L2)

一个页签。

## Properties

### key \{#key\}

```ts
readonly key: string;
```

Defined in: [tabs/tabs-ops.ts:4](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L4)

唯一键，等于去掉查询串与哈希的路径。

---

### pinned \{#pinned\}

```ts
readonly pinned: boolean;
```

Defined in: [tabs/tabs-ops.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L10)

固定：不可被关闭，排在最前。

---

### title \{#title\}

```ts
readonly title: string;
```

Defined in: [tabs/tabs-ops.ts:8](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L8)

标题。

---

### url \{#url\}

```ts
readonly url: string;
```

Defined in: [tabs/tabs-ops.ts:6](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L6)

跳转地址。
