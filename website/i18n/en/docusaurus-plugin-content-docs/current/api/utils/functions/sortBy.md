# sortBy()

```ts
function sortBy(key): (a, b) => number;
```

Defined in: [utils/src/array/sortBy.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/array/sortBy.ts#L17)

创建按直接属性自然升序排列的比较函数

## Parameters

| Parameter | Type          | Description          |
| --------- | ------------- | -------------------- |
| `key`     | `PropertyKey` | 用于排序的直接属性名 |

## Returns

可传给 Array.sort 的比较函数

(`a`, `b`) => `number`
