# RxDBAdapterName

```ts
type RxDBAdapterName = keyof RxDBAdapters | (string & object);
```

Defined in: [rxio/src/rxio-adapter.ts:1252](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L1252)

适配器名称

## Remarks

`(string & {})` 那一支让任意字符串都能传（未注册类型的适配器照样可用），
同时保留 [RxDBAdapters](/api/rxio/interfaces/RxDBAdapters.md) 已注册键的自动补全 —— 直接写 `string` 会把补全全吃掉。
