# chunkByPgParamLimit()

```ts
function chunkByPgParamLimit<T>(rows, paramsPerRow): T[][];
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:200](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L200)

按参数数量上限把批量数据分片。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter      | Type     | Description        |
| -------------- | -------- | ------------------ |
| `rows`         | `T`[]    | 数据行             |
| `paramsPerRow` | `number` | 每行占用的参数个数 |

## Returns

`T`[][]
