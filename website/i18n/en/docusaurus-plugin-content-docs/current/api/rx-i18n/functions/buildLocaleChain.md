# buildLocaleChain()

```ts
function buildLocaleChain(preferences): string[];
```

Defined in: [packages/rx-i18n/src/locale.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n/src/locale.ts#L46)

每个节点先精确匹配再查父语言，最后按首次出现顺序去重。

## Parameters

| Parameter     | Type                                                                |
| ------------- | ------------------------------------------------------------------- |
| `preferences` | [`LocalePreferences`](/api/rx-i18n/interfaces/LocalePreferences.md) |

## Returns

`string`[]
