# normalizeKVSchemaEntryType()

```ts
function normalizeKVSchemaEntryType(type): 'string' | 'number' | 'boolean' | 'date' | 'integer' | undefined;
```

Defined in: [packages/rx-model/src/entity-table/columns/build-editable-columns.ts:86](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-model/src/entity-table/columns/build-editable-columns.ts#L86)

Normalizes an entity property type to a keyValue Schema value type

Only string / enum / uuid / number / integer / boolean / date map directly,
all other types return undefined.

## Parameters

| Parameter | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Description                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `type`    | \| `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| [`uuid`](../../rx/enumerations/PropertyType.md#uuid) \| [`string`](../../rx/enumerations/PropertyType.md#string) \| [`enum`](../../rx/enumerations/PropertyType.md#enum) \| [`number`](../../rx/enumerations/PropertyType.md#number) \| [`integer`](../../rx/enumerations/PropertyType.md#integer) \| [`bigint`](../../rx/enumerations/PropertyType.md#bigint) \| [`boolean`](../../rx/enumerations/PropertyType.md#boolean) \| [`date`](../../rx/enumerations/PropertyType.md#date) \| [`binary`](../../rx/enumerations/PropertyType.md#binary) \| [`stringArray`](../../rx/enumerations/PropertyType.md#stringarray) \| [`numberArray`](../../rx/enumerations/PropertyType.md#numberarray) \| [`keyValue`](../../rx/enumerations/PropertyType.md#keyvalue) \| [`json`](../../rx/enumerations/PropertyType.md#json) \| `"binary"` \| `"date"` \| `"enum"` \| `"integer"` \| `"uuid"` \| `"numberArray"` \| `"stringArray"` \| `"keyValue"` \| `"json"` | Entity property type (PropertyType enum value) |

## Returns

`"string"` \| `"number"` \| `"boolean"` \| `"date"` \| `"integer"` \| `undefined`

The corresponding KVSchemaEntry value type; returns undefined when it cannot be mapped
