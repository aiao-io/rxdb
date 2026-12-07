# createAdminI18n()

```ts
function createAdminI18n(locale?, deviceLocale?): I18n;
```

Defined in: [i18n/index.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/i18n/index.ts#L22)

创建只带外壳目录的静态运行时，缺省跟随宿主语言；应用没有自己的 `I18n` 时使用。

## Parameters

| Parameter       | Type     | Description                                 |
| --------------- | -------- | ------------------------------------------- |
| `locale?`       | `string` | 初始语言，缺省跟随宿主语言。                |
| `deviceLocale?` | `string` | 宿主语言；省略时读取 `navigator.language`。 |

## Returns

[`I18n`](/api/rxio-i18n/classes/I18n.md)

运行时。
