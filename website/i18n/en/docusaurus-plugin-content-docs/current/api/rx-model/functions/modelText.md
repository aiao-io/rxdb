# modelText()

```ts
function modelText(key, params?, i18n?): string;
```

Defined in: [packages/rx-model/src/i18n.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/i18n.ts#L27)

读取组件目录，应用配置的目录优先。

## Parameters

| Parameter | Type                                                 | Default value      |
| --------- | ---------------------------------------------------- | ------------------ |
| `key`     | `string`                                             | `undefined`        |
| `params?` | `Record`&lt;`string`, `unknown`&gt;                  | `undefined`        |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md) | `defaultModelI18n` |

## Returns

`string`
