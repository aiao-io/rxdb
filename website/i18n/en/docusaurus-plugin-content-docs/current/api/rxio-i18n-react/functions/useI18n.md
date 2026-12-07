# useI18n()

```ts
function useI18n(runtime?): I18nBinding;
```

Defined in: [rxio-i18n-react/src/use-i18n.tsx:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-i18n-react/src/use-i18n.tsx#L76)

订阅当前国际化运行时，卸载时清理订阅。

## Parameters

| Parameter  | Type                                     | Description                         |
| ---------- | ---------------------------------------- | ----------------------------------- |
| `runtime?` | [`I18n`](/api/rxio-i18n/classes/I18n.md) | 可选的显式运行时，优先于 provider。 |

## Returns

[`I18nBinding`](/api/rxio-i18n-react/interfaces/I18nBinding.md)

当前语言、翻译和格式化函数。

## Throws

缺少 provider 且未传入运行时时抛错。
