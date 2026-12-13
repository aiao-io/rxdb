# useI18n()

```ts
function useI18n(runtime?): I18nBinding;
```

Defined in: [packages/rx-i18n-angular/src/use-i18n.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-i18n-angular/src/use-i18n.ts#L39)

订阅当前国际化运行时，随组件销毁清理订阅。

## Parameters

| Parameter  | Type                                   | Description                         |
| ---------- | -------------------------------------- | ----------------------------------- |
| `runtime?` | [`I18n`](/api/rx-i18n/classes/I18n.md) | 可选的显式运行时，优先于 provider。 |

## Returns

[`I18nBinding`](/api/rx-i18n-angular/interfaces/I18nBinding.md)

语言 signal、翻译和格式化函数。

## Throws

缺少 provider 且未传入运行时时抛错。
