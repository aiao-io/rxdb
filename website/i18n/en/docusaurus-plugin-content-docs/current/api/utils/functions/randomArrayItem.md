# randomArrayItem()

```ts
function randomArrayItem<T>(array): T | undefined;
```

Defined in: [packages/utils/src/random/randomArrayItem.ts:7](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/random/randomArrayItem.ts#L7)

从数组中随机选择一个元素。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type           | Description |
| --------- | -------------- | ----------- |
| `array`   | readonly `T`[] | 候选数组    |

## Returns

`T` \| `undefined`

随机元素；空数组返回 undefined
