# MatchResult

Defined in: [palette/fuzzy.ts:5](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L5)

一次匹配的结果。

## Properties

### ranges \{#ranges\}

```ts
readonly ranges: readonly MatchRange[];
```

Defined in: [palette/fuzzy.ts:9](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L9)

命中区间，已排序合并。

---

### score \{#score\}

```ts
readonly score: number;
```

Defined in: [palette/fuzzy.ts:7](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L7)

分数，越大越相关。
