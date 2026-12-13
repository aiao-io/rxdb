# useAiaoRx()

```ts
function useAiaoRx(): AiaoRx;
```

Defined in: [packages/rx-vue/src/rx-vue.ts:225](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-vue/src/rx-vue.ts#L225)

获取当前已就绪的 AiaoRx 实例。

## Returns

[`AiaoRx`](/api/rx/classes/AiaoRx.md)

当前 AiaoRx 实例。

## Throws

没有 provider、数据库尚未就绪时各抛一条不同的文案；异步 source 创建失败时
原样抛出创建异常（与 Angular / React 同语义）。
