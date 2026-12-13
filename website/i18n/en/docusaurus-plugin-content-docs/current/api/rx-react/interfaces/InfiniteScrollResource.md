---
sidebar_label: 'InfiniteScrollResource⟨T⟩'
---

# InfiniteScrollResource`<T>`

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L88)

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Properties

### error \{#error\}

```ts
readonly error: Error | undefined;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L96)

最近一次加载错误。

---

### hasMore \{#hasmore\}

```ts
readonly hasMore: boolean;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L98)

是否仍可能存在下一页。

---

### isEmpty \{#isempty\}

```ts
readonly isEmpty: boolean;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L92)

已完成首次加载且结果为空。

---

### isLoading \{#isloading\}

```ts
readonly isLoading: boolean;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L94)

当前是否正在加载新页面。

---

### loadMore \{#loadmore\}

```ts
readonly loadMore: () => void;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L100)

加载下一页。

#### Returns

`void`

---

### refresh \{#refresh\}

```ts
readonly refresh: () => void;
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L102)

清空当前页面并重新加载第一页。

#### Returns

`void`

---

### value \{#value\}

```ts
readonly value: T[];
```

Defined in: [packages/rx-react/src/useInfiniteScroll.ts:90](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-react/src/useInfiniteScroll.ts#L90)

已加载页面合并后的实体。
