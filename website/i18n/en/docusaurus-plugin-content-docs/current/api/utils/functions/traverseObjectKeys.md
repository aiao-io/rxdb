# traverseObjectKeys()

```ts
function traverseObjectKeys(value, callback, activeObjects?): void;
```

Defined in: [utils/src/collection/traverseObjectKeys.ts:23](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/collection/traverseObjectKeys.ts#L23)

深度优先遍历普通对象中的所有自有键

## Parameters

| Parameter        | Type                      | Description              |
| ---------------- | ------------------------- | ------------------------ |
| `value`          | `unknown`                 | 要遍历的对象或数组       |
| `callback`       | `Callback`                | 每个对象属性对应的回调   |
| `activeObjects?` | `WeakSet`&lt;`object`&gt; | 当前递归路径中的对象集合 |

## Returns

`void`
