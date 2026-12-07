# MatchResult

Defined in: [palette/fuzzy.ts:5](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/palette/fuzzy.ts#L5)

一次匹配的结果。

## Properties

### ranges \{#ranges\}

```ts
readonly ranges: readonly MatchRange[];
```

Defined in: [palette/fuzzy.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/palette/fuzzy.ts#L9)

命中区间，已排序合并。

---

### score \{#score\}

```ts
readonly score: number;
```

Defined in: [palette/fuzzy.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/palette/fuzzy.ts#L7)

分数，越大越相关。
