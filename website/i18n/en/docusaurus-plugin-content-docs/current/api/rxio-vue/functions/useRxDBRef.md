# useRxDBRef()

```ts
function useRxDBRef(): RxDBRef<RxDB>;
```

Defined in: [rxio-vue/src/rxio-vue.ts:210](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-vue/src/rxio-vue.ts#L210)

获取已提供的 RxDB 响应式引用。

## Returns

[`RxDBRef`](/api/rxio-vue/type-aliases/RxDBRef.md)&lt;[`RxDB`](/api/rxio/classes/RxDB.md)&gt;

当前 provider 中的只读引用，允许数据库异步就绪。

## Throws

未找到 RxDB provider 时抛出错误。
