# RecordDeletePredicate

```ts
type RecordDeletePredicate = (record) => boolean;
```

Defined in: [rxio-model/src/entity-table/columns/column-utils.ts:662](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-table/columns/column-utils.ts#L662)

判定某一行能否删除；`actionsColumn` 逐行调用

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `record`  | `Readonly`&lt;`Record`&lt;`string`, `unknown`&gt;&gt; |

## Returns

`boolean`
