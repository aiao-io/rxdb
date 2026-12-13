# flattenDeep()

```ts
function flattenDeep<T>(array): T[];
```

Defined in: [packages/utils/src/array/flattenDeep.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/array/flattenDeep.ts#L11)

将任意深度的嵌套数组完全扁平化为一维数组

## Type Parameters

| Type Parameter                    | Description        |
| --------------------------------- | ------------------ |
| <a id="type-parameter-t"></a> `T` | 数组元素的基础类型 |

## Parameters

| Parameter | Type                     | Description        |
| --------- | ------------------------ | ------------------ |
| `array`   | `NestedArray`&lt;`T`&gt; | 任意深度的嵌套数组 |

## Returns

`T`[]

完全扁平化后的一维数组

## Throws

循环引用时抛出 TypeError
