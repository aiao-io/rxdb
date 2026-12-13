# hasRepositoryMethod()

```ts
function hasRepositoryMethod(obj, methodName): boolean;
```

Defined in: [packages/utils/src/types/repository-query.ts:79](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/types/repository-query.ts#L79)

检查对象是否具有指定的查询方法

## Parameters

| Parameter    | Type      | Description  |
| ------------ | --------- | ------------ |
| `obj`        | `unknown` | 要检查的对象 |
| `methodName` | `string`  | 方法名称     |

## Returns

`boolean`

如果对象具有该方法则返回 true

## Example

```typescript
if (hasRepositoryMethod(User, 'find')) {
  // User 具有 find 方法
}
```
