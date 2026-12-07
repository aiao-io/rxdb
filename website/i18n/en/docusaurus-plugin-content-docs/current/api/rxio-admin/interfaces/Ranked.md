---
sidebar_label: 'Ranked⟨T⟩'
---

# Ranked`<T>`

Defined in: [palette/fuzzy.ts:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L121)

排序后的候选。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`Rankable`](/api/rxio-admin/interfaces/Rankable.md) |

## Properties

### item \{#item\}

```ts
readonly item: T;
```

Defined in: [palette/fuzzy.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L123)

原候选。

---

### labelRanges \{#labelranges\}

```ts
readonly labelRanges: readonly MatchRange[];
```

Defined in: [palette/fuzzy.ts:127](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L127)

主文本的命中区间；仅在次要文本命中时为空。

---

### score \{#score\}

```ts
readonly score: number;
```

Defined in: [palette/fuzzy.ts:125](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/palette/fuzzy.ts#L125)

综合分。
