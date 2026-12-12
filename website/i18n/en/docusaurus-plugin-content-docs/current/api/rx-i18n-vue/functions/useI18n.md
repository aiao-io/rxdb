# useI18n()

```ts
function useI18n(runtime?): I18nBinding;
```

Defined in: [rx-i18n-vue/src/use-i18n.ts:47](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-i18n-vue/src/use-i18n.ts#L47)

订阅当前国际化运行时，随 effect scope 销毁清理订阅。

## Parameters

| Parameter  | Type                                   | Description                         |
| ---------- | -------------------------------------- | ----------------------------------- |
| `runtime?` | [`I18n`](/api/rx-i18n/classes/I18n.md) | 可选的显式运行时，优先于 provider。 |

## Returns

[`I18nBinding`](/api/rx-i18n-vue/interfaces/I18nBinding.md)

语言 ref、翻译和格式化函数。

## Throws

缺少 provider 且未传入运行时时抛错。
