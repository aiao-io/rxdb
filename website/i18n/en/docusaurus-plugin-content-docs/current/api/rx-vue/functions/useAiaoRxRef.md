# useAiaoRxRef()

```ts
function useAiaoRxRef(): AiaoRxRef<AiaoRx>;
```

Defined in: [packages/rx-vue/src/rx-vue.ts:210](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-vue/src/rx-vue.ts#L210)

获取已提供的 AiaoRx 响应式引用。

## Returns

[`AiaoRxRef`](/api/rx-vue/type-aliases/AiaoRxRef.md)&lt;[`AiaoRx`](/api/rx/classes/AiaoRx.md)&gt;

当前 provider 中的只读引用，允许数据库异步就绪。

## Throws

未找到 AiaoRx provider 时抛出错误。
