# MatchResult

Defined in: [packages/rx-admin/src/palette/fuzzy.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/fuzzy.ts#L5)

一次匹配的结果。

## Properties

### ranges \{#ranges\}

```ts
readonly ranges: readonly MatchRange[];
```

Defined in: [packages/rx-admin/src/palette/fuzzy.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/fuzzy.ts#L9)

命中区间，已排序合并。

---

### score \{#score\}

```ts
readonly score: number;
```

Defined in: [packages/rx-admin/src/palette/fuzzy.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/palette/fuzzy.ts#L7)

分数，越大越相关。
