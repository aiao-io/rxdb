# translateAdmin()

```ts
function translateAdmin(i18n, key, params?): string;
```

Defined in: [i18n/index.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/i18n/index.ts#L38)

翻译外壳文案。

## Parameters

| Parameter | Type                                     | Description |
| --------- | ---------------------------------------- | ----------- |
| `i18n`    | [`I18n`](/api/rxio-i18n/classes/I18n.md) | 运行时。    |
| `key`     | `string`                                 | 文案键。    |
| `params?` | `Record`&lt;`string`, `unknown`&gt;      | ICU 参数。  |

## Returns

`string`

译文；键缺失时返回键本身。
