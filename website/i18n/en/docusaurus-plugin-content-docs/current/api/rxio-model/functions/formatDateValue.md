# formatDateValue()

```ts
function formatDateValue(v, i18n?): string;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:120](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/columns/column-utils.ts#L120)

格式化日期值为本地字符串

## Parameters

| Parameter | Type                                                   | Description                                  |
| --------- | ------------------------------------------------------ | -------------------------------------------- |
| `v`       | `unknown`                                              | 待格式化的日期值                             |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md) | 显式配置的格式化运行时；省略时保留原日期格式 |

## Returns

`string`

包含时分秒的本地化日期字符串
