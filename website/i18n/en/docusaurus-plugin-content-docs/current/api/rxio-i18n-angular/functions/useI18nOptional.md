# useI18nOptional()

```ts
function useI18nOptional(): I18nBinding | undefined;
```

Defined in: [rxio-i18n-angular/src/use-i18n.ts:80](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-i18n-angular/src/use-i18n.ts#L80)

订阅可选的 provider，缺少时不创建订阅。

## Returns

[`I18nBinding`](/api/rxio-i18n-angular/interfaces/I18nBinding.md) \| `undefined`

国际化绑定；缺少 provider 时为 `undefined`。
