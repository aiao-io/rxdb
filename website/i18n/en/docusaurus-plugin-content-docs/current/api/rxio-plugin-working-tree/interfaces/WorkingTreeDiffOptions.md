# WorkingTreeDiffOptions

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:44](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L44)

一次 `diff()` 的可选项（contracts/core-api.md §3）。

## Remarks

**键集是封闭的**：四个键里没有任何一个指向第二个比较端。新增键之前先回答
「它会不会让调用方问出一个 `commit()` 无法据以提交的问题」——`from` / `to` / `ref`
都会，所以它们不在这里。

## Properties

### cursor? \{#cursor\}

```ts
readonly cursor?: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L55)

上一页的 [WorkingTreeDiff.nextCursor](/api/rxio-plugin-working-tree/interfaces/WorkingTreeDiff.md#nextcursor)；从它之后接着读。**只在 `granularity: 'entity'` 下可用**

---

### entities? \{#entities\}

```ts
readonly entities?: readonly string[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L49)

只看这些实体名；给空数组即「一个都不看」，不当成「不过滤」

---

### granularity? \{#granularity\}

```ts
readonly granularity?: WorkingTreeDiffGranularity;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L46)

摊开的粒度，默认 `'entity'`

---

### limit? \{#limit\}

```ts
readonly limit?: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L52)

本页最多给几行；不给即一次给全。**只在 `granularity: 'entity'` 下可用**
