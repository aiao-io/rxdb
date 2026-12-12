# RxDBAdapterName

```ts
type RxDBAdapterName = 
  | keyof RxDBAdapters
  | string & object;
```

Defined in: [rx/src/rx-adapter.ts:1252](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-adapter.ts#L1252)

适配器名称

## Remarks

`(string & {})` 那一支让任意字符串都能传（未注册类型的适配器照样可用），
同时保留 [RxDBAdapters](/api/rx/interfaces/RxDBAdapters.md) 已注册键的自动补全 —— 直接写 `string` 会把补全全吃掉。
