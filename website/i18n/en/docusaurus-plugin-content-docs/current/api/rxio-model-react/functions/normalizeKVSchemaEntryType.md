# normalizeKVSchemaEntryType()

```ts
function normalizeKVSchemaEntryType(type): 'string' | 'number' | 'boolean' | 'date' | 'integer' | undefined;
```

Defined in: [rxio-model/dist/entity-table/columns/build-editable-columns.d.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/build-editable-columns.d.ts#L47)

将实体属性类型归一化为 keyValue Schema 值类型

仅 string / enum / uuid / number / integer / boolean / date 可直接映射，
其余类型返回 undefined。

## Parameters

| Parameter | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Description                         |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `type`    | \| `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| `"date"` \| [`uuid`](/api/rxio/enumerations/PropertyType.md#uuid) \| [`string`](/api/rxio/enumerations/PropertyType.md#string) \| [`enum`](/api/rxio/enumerations/PropertyType.md#enum) \| [`number`](/api/rxio/enumerations/PropertyType.md#number) \| [`integer`](/api/rxio/enumerations/PropertyType.md#integer) \| [`bigint`](/api/rxio/enumerations/PropertyType.md#bigint) \| [`boolean`](/api/rxio/enumerations/PropertyType.md#boolean) \| [`date`](/api/rxio/enumerations/PropertyType.md#date) \| [`binary`](/api/rxio/enumerations/PropertyType.md#binary) \| [`stringArray`](/api/rxio/enumerations/PropertyType.md#stringarray) \| [`numberArray`](/api/rxio/enumerations/PropertyType.md#numberarray) \| [`keyValue`](/api/rxio/enumerations/PropertyType.md#keyvalue) \| [`json`](/api/rxio/enumerations/PropertyType.md#json) \| `"binary"` \| `"enum"` \| `"integer"` \| `"uuid"` \| `"numberArray"` \| `"stringArray"` \| `"keyValue"` \| `"json"` | 实体属性类型（PropertyType 枚举值） |

## Returns

`"string"` \| `"number"` \| `"boolean"` \| `"date"` \| `"integer"` \| `undefined`

对应的 KVSchemaEntry 值类型；无法映射时返回 undefined
