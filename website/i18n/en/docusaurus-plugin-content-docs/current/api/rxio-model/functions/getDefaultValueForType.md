# getDefaultValueForType()

```ts
function getDefaultValueForType(type): unknown;
```

Defined in: [rxio-model/src/query-builder/utils/value-input.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/utils/value-input.ts#L65)

返回指定输入控件类型的默认值。

## Parameters

| Parameter | Type     | Description                           |
| --------- | -------- | ------------------------------------- |
| `type`    | `string` | 输入控件类型（getInputType 的返回值） |

## Returns

`unknown`

对应类型的默认值：boolean 为 false、range/array/enum-array 为 []、subquery 为 undefined、none/number/date 为 null、其余为 ''
