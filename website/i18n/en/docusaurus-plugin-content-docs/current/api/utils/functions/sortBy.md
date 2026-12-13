# sortBy()

```ts
function sortBy(key): (a, b) => number;
```

Defined in: [packages/utils/src/array/sortBy.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/array/sortBy.ts#L17)

创建按直接属性自然升序排列的比较函数

## Parameters

| Parameter | Type          | Description          |
| --------- | ------------- | -------------------- |
| `key`     | `PropertyKey` | 用于排序的直接属性名 |

## Returns

可传给 Array.sort 的比较函数

(`a`, `b`) => `number`
