# AiaoRxAdapterName

```ts
type AiaoRxAdapterName = keyof AiaoRxAdapters | (string & object);
```

Defined in: [packages/rx/src/rx-adapter.ts:1252](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-adapter.ts#L1252)

适配器名称

## Remarks

`(string & {})` 那一支让任意字符串都能传（未注册类型的适配器照样可用），
同时保留 [AiaoRxAdapters](/api/rx/interfaces/AiaoRxAdapters.md) 已注册键的自动补全 —— 直接写 `string` 会把补全全吃掉。
