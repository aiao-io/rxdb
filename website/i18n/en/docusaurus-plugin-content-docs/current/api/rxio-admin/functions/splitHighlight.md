# splitHighlight()

```ts
function splitHighlight(text, ranges): TextSegment[];
```

Defined in: [palette/fuzzy.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/palette/fuzzy.ts#L98)

按命中区间切分文本，供界面安全渲染高亮（不使用 innerHTML）。

## Parameters

| Parameter | Type                                                                  | Description |
| --------- | --------------------------------------------------------------------- | ----------- |
| `text`    | `string`                                                              | 原文。      |
| `ranges`  | readonly [`MatchRange`](/api/rxio-admin/type-aliases/MatchRange.md)[] | 命中区间。  |

## Returns

[`TextSegment`](/api/rxio-admin/interfaces/TextSegment.md)[]

交替的未命中 / 命中片段。
