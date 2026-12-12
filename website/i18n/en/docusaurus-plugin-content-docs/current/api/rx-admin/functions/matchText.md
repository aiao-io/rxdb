# matchText()

```ts
function matchText(query, text): MatchResult | null;
```

Defined in: [rx-admin/src/palette/fuzzy.ts:77](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/palette/fuzzy.ts#L77)

模糊匹配：查询按空白拆成多个词，每个词都必须命中；连续子串优于离散子序列，开头与词边界加分。

## Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `query`   | `string` | 查询文本。     |
| `text`    | `string` | 被匹配的文本。 |

## Returns

[`MatchResult`](/api/rx-admin/interfaces/MatchResult.md) \| `null`

命中结果；任一词未命中或查询为空返回 `null`。
