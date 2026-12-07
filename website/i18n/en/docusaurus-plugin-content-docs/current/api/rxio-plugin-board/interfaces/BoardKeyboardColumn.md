# BoardKeyboardColumn

Defined in: [rxio-plugin-board/src/keyboard.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/keyboard.ts#L25)

键盘移动的列：完整任务序列 + 可见序列（筛选隐藏的卡片只在完整序列里）。

## Extends

- [`MenuMoveColumnView`](/api/rxio-plugin-board/interfaces/MenuMoveColumnView.md)

## Properties

### columnId \{#columnid\}

```ts
readonly columnId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:139](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/drop-resolution.ts#L139)

#### Inherited from

[`MenuMoveColumnView`](/api/rxio-plugin-board/interfaces/MenuMoveColumnView.md).[`columnId`](/api/rxio-plugin-board/interfaces/MenuMoveColumnView.md#columnid)

---

### taskIds \{#taskids\}

```ts
readonly taskIds: readonly `${string}-${string}-${string}-${string}-${string}`[];
```

Defined in: [rxio-plugin-board/src/drop-resolution.ts:140](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/drop-resolution.ts#L140)

#### Inherited from

[`MenuMoveColumnView`](/api/rxio-plugin-board/interfaces/MenuMoveColumnView.md).[`taskIds`](/api/rxio-plugin-board/interfaces/MenuMoveColumnView.md#taskids)

---

### visibleIds \{#visibleids\}

```ts
readonly visibleIds: readonly `${string}-${string}-${string}-${string}-${string}`[];
```

Defined in: [rxio-plugin-board/src/keyboard.ts:26](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/keyboard.ts#L26)
