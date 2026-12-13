# CardDropColumnView

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:18](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L18)

列视图：容器矩形 + 可见卡片矩形 + 完整任务序列（含被过滤或不在渲染窗口内的行）。

## Properties

### cards \{#cards\}

```ts
readonly cards: readonly object[];
```

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L21)

---

### columnId \{#columnid\}

```ts
readonly columnId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L19)

---

### rect \{#rect\}

```ts
readonly rect: object;
```

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L20)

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

Defined in: [packages/rx-plugin-board/src/drop-resolution.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/drop-resolution.ts#L22)
