# CardDropColumnView

Defined in: [rxio-plugin-board/src/drop-resolution.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/drop-resolution.ts#L18)

列视图：容器矩形 + 可见卡片矩形 + 完整任务序列（含被过滤或不在渲染窗口内的行）。

## Properties

### cards \{#cards\}

```ts
readonly cards: readonly object[];
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/drop-resolution.ts#L21)

---

### columnId \{#columnid\}

```ts
readonly columnId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/drop-resolution.ts#L19)

---

### rect \{#rect\}

```ts
readonly rect: object;
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/drop-resolution.ts#L20)

#### bottom

```ts
readonly bottom: number;
```

#### left

```ts
readonly left: number;
```

#### right

```ts
readonly right: number;
```

#### top

```ts
readonly top: number;
```

---

### taskIds \{#taskids\}

```ts
readonly taskIds: readonly `${string}-${string}-${string}-${string}-${string}`[];
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/drop-resolution.ts#L22)
