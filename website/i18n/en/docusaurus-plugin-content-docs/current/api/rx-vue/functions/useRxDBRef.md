# useRxDBRef()

```ts
function useRxDBRef(): RxDBRef<RxDB>;
```

Defined in: [rx-vue/src/rx-vue.ts:210](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-vue/src/rx-vue.ts#L210)

获取已提供的 RxDB 响应式引用。

## Returns

[`RxDBRef`](/api/rx-vue/type-aliases/RxDBRef.md)&lt;[`RxDB`](/api/rx/classes/RxDB.md)&gt;

当前 provider 中的只读引用，允许数据库异步就绪。

## Throws

未找到 RxDB provider 时抛出错误。
