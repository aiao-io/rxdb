# normalizeKVSchemaEntryType()

```ts
function normalizeKVSchemaEntryType(type): 'string' | 'number' | 'boolean' | 'integer' | 'date' | undefined;
```

Defined in: packages/rx-model/dist/entity-table/columns/build-editable-columns.d.ts:40

Normalizes an entity property type into a keyValue Schema value type

Only string / enum / uuid / number / integer / boolean / date can be mapped directly;
all other types return undefined.

## Parameters

| Parameter | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Description                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `type`    | \| `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| [`uuid`](../../rx/enumerations/PropertyType.md#uuid) \| [`string`](../../rx/enumerations/PropertyType.md#string) \| [`enum`](../../rx/enumerations/PropertyType.md#enum) \| [`number`](../../rx/enumerations/PropertyType.md#number) \| [`integer`](../../rx/enumerations/PropertyType.md#integer) \| [`bigint`](../../rx/enumerations/PropertyType.md#bigint) \| [`boolean`](../../rx/enumerations/PropertyType.md#boolean) \| [`date`](../../rx/enumerations/PropertyType.md#date) \| [`binary`](../../rx/enumerations/PropertyType.md#binary) \| [`stringArray`](../../rx/enumerations/PropertyType.md#stringarray) \| [`numberArray`](../../rx/enumerations/PropertyType.md#numberarray) \| [`keyValue`](../../rx/enumerations/PropertyType.md#keyvalue) \| [`json`](../../rx/enumerations/PropertyType.md#json) \| `"integer"` \| `"date"` \| `"binary"` \| `"enum"` \| `"uuid"` \| `"numberArray"` \| `"stringArray"` \| `"keyValue"` \| `"json"` | Entity property type (a PropertyType enum value) |

## Returns

`"string"` \| `"number"` \| `"boolean"` \| `"integer"` \| `"date"` \| `undefined`

The corresponding KVSchemaEntry value type; returns undefined when it cannot be mapped
