# chunkByPgParamLimit()

```ts
function chunkByPgParamLimit<T>(rows, paramsPerRow): T[][];
```

Defined in: [rx-adapter-pglite/src/pglite.utils.ts:213](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/pglite.utils.ts#L213)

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
