# modelText()

```ts
function modelText(key, params?, i18n?): string;
```

Defined in: [rx-model/src/i18n.ts:27](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/i18n.ts#L27)

读取组件目录，应用配置的目录优先。

## Parameters

| Parameter | Type                                                 | Default value      |
| --------- | ---------------------------------------------------- | ------------------ |
| `key`     | `string`                                             | `undefined`        |
| `params?` | `Record`&lt;`string`, `unknown`&gt;                  | `undefined`        |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md) | `defaultModelI18n` |

## Returns

`string`
