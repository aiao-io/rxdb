# useI18n()

```ts
function useI18n(runtime?): I18nBinding;
```

Defined in: [rxio-i18n-vue/src/use-i18n.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-i18n-vue/src/use-i18n.ts#L47)

订阅当前国际化运行时，随 effect scope 销毁清理订阅。

## Parameters

| Parameter  | Type                                     | Description                         |
| ---------- | ---------------------------------------- | ----------------------------------- |
| `runtime?` | [`I18n`](/api/rxio-i18n/classes/I18n.md) | 可选的显式运行时，优先于 provider。 |

## Returns

[`I18nBinding`](/api/rxio-i18n-vue/interfaces/I18nBinding.md)

语言 ref、翻译和格式化函数。

## Throws

缺少 provider 且未传入运行时时抛错。
