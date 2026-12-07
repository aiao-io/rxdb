# modelText()

```ts
function modelText(key, params?, i18n?): string;
```

Defined in: [rxio-model/src/i18n.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/i18n.ts#L27)

读取组件目录，应用配置的目录优先。

## Parameters

| Parameter | Type                                                   | Default value      |
| --------- | ------------------------------------------------------ | ------------------ |
| `key`     | `string`                                               | `undefined`        |
| `params?` | `Record`&lt;`string`, `unknown`&gt;                    | `undefined`        |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md) | `defaultModelI18n` |

## Returns

`string`
