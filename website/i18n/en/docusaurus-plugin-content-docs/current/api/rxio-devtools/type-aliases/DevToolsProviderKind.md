---
sidebar_label: 'DevToolsProviderKind⟨TDomain⟩'
---

# DevToolsProviderKind`<TDomain>`

```ts
type DevToolsProviderKind<TDomain> = (typeof DEVTOOLS_PROVIDER_KINDS)[TDomain][number];
```

Defined in: [provider/descriptor.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/descriptor.ts#L39)

领域到语义 kind 的映射。

## Type Parameters

| Type Parameter                                                                                                                                | Default type                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| <a id="type-parameter-tdomain"></a> `TDomain` _extends_ [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) | [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) |
