# buildLocaleChain()

```ts
function buildLocaleChain(preferences): string[];
```

Defined in: [locale.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/locale.ts#L46)

每个节点先精确匹配再查父语言，最后按首次出现顺序去重。

## Parameters

| Parameter     | Type                                                                  |
| ------------- | --------------------------------------------------------------------- |
| `preferences` | [`LocalePreferences`](/api/rxio-i18n/interfaces/LocalePreferences.md) |

## Returns

`string`[]
