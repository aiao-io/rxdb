# formatDateValue()

```ts
function formatDateValue(v, i18n?): string;
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:86](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L86)

格式化日期值为本地字符串

## Parameters

| Parameter | Type                                                           | Description                                  |
| --------- | -------------------------------------------------------------- | -------------------------------------------- |
| `v`       | `unknown`                                                      | 待格式化的日期值                             |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md) | 显式配置的格式化运行时；省略时保留原日期格式 |

## Returns

`string`

包含时分秒的本地化日期字符串
