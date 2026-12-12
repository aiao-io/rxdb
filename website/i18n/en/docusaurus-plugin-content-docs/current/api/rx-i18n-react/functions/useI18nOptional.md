# useI18nOptional()

```ts
function useI18nOptional(): I18nBinding | undefined;
```

Defined in: [rx-i18n-react/src/use-i18n.tsx:87](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-i18n-react/src/use-i18n.tsx#L87)

订阅可选的 provider，缺少时不创建订阅。

## Returns

[`I18nBinding`](/api/rx-i18n-react/interfaces/I18nBinding.md) \| `undefined`

国际化绑定；缺少 provider 时为 `undefined`。
