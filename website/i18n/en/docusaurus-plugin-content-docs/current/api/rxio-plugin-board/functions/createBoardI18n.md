# createBoardI18n()

```ts
function createBoardI18n(deviceLocale?): I18n;
```

Defined in: [rxio-plugin-board/src/i18n/runtime.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/i18n/runtime.ts#L10)

创建只带看板目录的静态运行时，缺省跟随宿主语言；应用没有自己的 `I18n` 时使用。

## Parameters

| Parameter       | Type     | Description                                 |
| --------------- | -------- | ------------------------------------------- |
| `deviceLocale?` | `string` | 宿主语言；省略时读取 `navigator.language`。 |

## Returns

[`I18n`](/api/rxio-i18n/classes/I18n.md)

运行时。
