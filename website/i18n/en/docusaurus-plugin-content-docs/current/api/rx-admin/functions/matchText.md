# matchText()

```ts
function matchText(query, text): MatchResult | null;
```

Defined in: [rx-admin/src/palette/fuzzy.ts:77](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/palette/fuzzy.ts#L77)

模糊匹配：查询按空白拆成多个词，每个词都必须命中；连续子串优于离散子序列，开头与词边界加分。

## Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `query`   | `string` | 查询文本。     |
| `text`    | `string` | 被匹配的文本。 |

## Returns

[`MatchResult`](/api/rx-admin/interfaces/MatchResult.md) \| `null`

命中结果；任一词未命中或查询为空返回 `null`。
