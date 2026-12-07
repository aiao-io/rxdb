---
sidebar_label: 'DevToolsProviderOperation⟨TDomain⟩'
---

# DevToolsProviderOperation`<TDomain>`

```ts
type DevToolsProviderOperation<TDomain> = (typeof DEVTOOLS_PROVIDER_OPERATIONS)[TDomain][number];
```

Defined in: [provider/descriptor.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/descriptor.ts#L57)

领域到操作名的映射。

## Type Parameters

| Type Parameter                                                                                                                                | Default type                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| <a id="type-parameter-tdomain"></a> `TDomain` _extends_ [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) | [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) |
