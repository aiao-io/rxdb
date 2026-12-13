# useI18nOptional()

```ts
function useI18nOptional(): I18nBinding | undefined;
```

Defined in: [packages/rx-i18n-angular/src/use-i18n.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n-angular/src/use-i18n.ts#L80)

订阅可选的 provider，缺少时不创建订阅。

## Returns

[`I18nBinding`](/api/rx-i18n-angular/interfaces/I18nBinding.md) \| `undefined`

国际化绑定；缺少 provider 时为 `undefined`。
