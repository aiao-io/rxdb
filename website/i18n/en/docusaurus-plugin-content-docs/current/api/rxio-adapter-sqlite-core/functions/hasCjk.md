# hasCjk()

```ts
function hasCjk(value): boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/fts5/cjk-bigram.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/fts5/cjk-bigram.ts#L41)

判断字符串是否含有连续 CJK 文本。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `value`   | `string` | 待检测文本  |

## Returns

`boolean`

含任意 CJK 字符时为 `true`
