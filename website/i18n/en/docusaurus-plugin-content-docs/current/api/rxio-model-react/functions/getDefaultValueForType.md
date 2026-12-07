# getDefaultValueForType()

```ts
function getDefaultValueForType(type): unknown;
```

Defined in: [rxio-model/dist/query-builder/utils/value-input.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/value-input.d.ts#L21)

返回指定输入控件类型的默认值。

## Parameters

| Parameter | Type     | Description                           |
| --------- | -------- | ------------------------------------- |
| `type`    | `string` | 输入控件类型（getInputType 的返回值） |

## Returns

`unknown`

对应类型的默认值：boolean 为 false、range/array/enum-array 为 []、subquery 为 undefined、none/number/date 为 null、其余为 ''
