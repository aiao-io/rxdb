# hasCjk()

```ts
function hasCjk(value): boolean;
```

Defined in: [rx-adapter-sqlite-core/src/fts5/cjk-bigram.ts:41](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/fts5/cjk-bigram.ts#L41)

判断字符串是否含有连续 CJK 文本。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `value`   | `string` | 待检测文本  |

## Returns

`boolean`

含任意 CJK 字符时为 `true`
