# CreateContext

Defined in: [rxio-adapter-http/src/http.interface.ts:151](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/http.interface.ts#L151)

`create` 写入口的上下文。

## Remarks

`data` 是 `unknown`：core 的 duck 签名是 `create<R>(entityName, data: R)`，行类型由
**每次调用**决定，不由适配器实例决定（理由同 [FetchMetadataContext](/api/rxio-adapter-http/interfaces/FetchMetadataContext.md)）。

## Properties

### data \{#data\}

```ts
data: unknown;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:153](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/http.interface.ts#L153)

---

### entityName \{#entityname\}

```ts
entityName: string;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:152](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/http.interface.ts#L152)
