# createTheme()

```ts
function createTheme(isDark, cssVars): TableTheme;
```

Defined in: [rxio-model/src/entity-table/vtable/table-theme.ts:168](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-theme.ts#L168)

基于 daisyUI CSS 变量构建 VTable 主题

## Parameters

| Parameter | Type                                                         | Description       |
| --------- | ------------------------------------------------------------ | ----------------- |
| `isDark`  | `boolean`                                                    | 是否暗色模式      |
| `cssVars` | [`CSSVariables`](/api/rxio-model/interfaces/CSSVariables.md) | 主题 CSS 变量集合 |

## Returns

`TableTheme`

VTable 主题对象
