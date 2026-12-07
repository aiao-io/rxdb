# useI18nOptional()

```ts
function useI18nOptional(): I18nBinding | undefined;
```

Defined in: [rxio-i18n-angular/src/use-i18n.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-i18n-angular/src/use-i18n.ts#L80)

订阅可选的 provider，缺少时不创建订阅。

## Returns

[`I18nBinding`](/api/rxio-i18n-angular/interfaces/I18nBinding.md) \| `undefined`

国际化绑定；缺少 provider 时为 `undefined`。
