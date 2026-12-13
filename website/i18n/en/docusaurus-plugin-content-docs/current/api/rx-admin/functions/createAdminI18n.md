# createAdminI18n()

```ts
function createAdminI18n(locale?, deviceLocale?): I18n;
```

Defined in: [packages/rx-admin/src/i18n/index.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/i18n/index.ts#L22)

创建只带外壳目录的静态运行时，缺省跟随宿主语言；应用没有自己的 `I18n` 时使用。

## Parameters

| Parameter       | Type     | Description                                 |
| --------------- | -------- | ------------------------------------------- |
| `locale?`       | `string` | 初始语言，缺省跟随宿主语言。                |
| `deviceLocale?` | `string` | 宿主语言；省略时读取 `navigator.language`。 |

## Returns

[`I18n`](/api/rx-i18n/classes/I18n.md)

运行时。
