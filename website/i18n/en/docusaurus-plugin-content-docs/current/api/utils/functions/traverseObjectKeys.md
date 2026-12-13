# traverseObjectKeys()

```ts
function traverseObjectKeys(value, callback, activeObjects?): void;
```

Defined in: [packages/utils/src/collection/traverseObjectKeys.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/collection/traverseObjectKeys.ts#L23)

深度优先遍历普通对象中的所有自有键

## Parameters

| Parameter        | Type                      | Description              |
| ---------------- | ------------------------- | ------------------------ |
| `value`          | `unknown`                 | 要遍历的对象或数组       |
| `callback`       | `Callback`                | 每个对象属性对应的回调   |
| `activeObjects?` | `WeakSet`&lt;`object`&gt; | 当前递归路径中的对象集合 |

## Returns

`void`
