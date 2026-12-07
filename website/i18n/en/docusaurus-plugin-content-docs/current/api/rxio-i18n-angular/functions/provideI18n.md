# provideI18n()

```ts
function provideI18n(runtime): Provider;
```

Defined in: [rxio-i18n-angular/src/use-i18n.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-i18n-angular/src/use-i18n.ts#L24)

在当前注入器中提供运行时，销毁责任归调用方。

## Parameters

| Parameter | Type                                                                                            | Description                    |
| --------- | ----------------------------------------------------------------------------------------------- | ------------------------------ |
| `runtime` | \| [`I18n`](/api/rxio-i18n/classes/I18n.md) \| (() => [`I18n`](/api/rxio-i18n/classes/I18n.md)) | 已创建的运行时或同步构造工厂。 |

## Returns

`Provider`

Angular provider。
