# nextThemeName()

```ts
function nextThemeName(current, themes): string;
```

Defined in: [rx-admin/src/theme/themes.ts:94](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/theme/themes.ts#L94)

顶栏主题按钮的下一个状态：system → 浅色 → 深色 → system。

## Parameters

| Parameter | Type                                                                | Description    |
| --------- | ------------------------------------------------------------------- | -------------- |
| `current` | `string`                                                            | 当前主题偏好。 |
| `themes`  | readonly [`ThemeOption`](/api/rx-admin/interfaces/ThemeOption.md)[] | 可选主题。     |

## Returns

`string`

下一个主题偏好；不在循环里的主题回到浅色。
