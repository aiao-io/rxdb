# watermarkBackground()

```ts
function watermarkBackground(content): string;
```

Defined in: [rx-admin/src/widgets/watermark.ts:57](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/widgets/watermark.ts#L57)

生成可直接用作 `background-image` 的 CSS `url(...)`。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `content` | `string` | 水印文案。  |

## Returns

`string`

CSS 值；文案为空返回空串。
