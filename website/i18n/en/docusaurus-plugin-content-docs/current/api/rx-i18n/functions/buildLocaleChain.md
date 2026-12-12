# buildLocaleChain()

```ts
function buildLocaleChain(preferences): string[];
```

Defined in: [rx-i18n/src/locale.ts:46](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n/src/locale.ts#L46)

每个节点先精确匹配再查父语言，最后按首次出现顺序去重。

## Parameters

| Parameter     | Type                                                                |
| ------------- | ------------------------------------------------------------------- |
| `preferences` | [`LocalePreferences`](/api/rx-i18n/interfaces/LocalePreferences.md) |

## Returns

`string`[]
