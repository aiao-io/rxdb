---
sidebar_label: 'DevToolsProviderKind⟨TDomain⟩'
---

# DevToolsProviderKind`<TDomain>`

```ts
type DevToolsProviderKind<TDomain> = (typeof DEVTOOLS_PROVIDER_KINDS)[TDomain][number];
```

Defined in: [provider/descriptor.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L39)

领域到语义 kind 的映射。

## Type Parameters

| Type Parameter                                                                                                                                | Default type                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| <a id="type-parameter-tdomain"></a> `TDomain` _extends_ [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) | [`DevToolsProviderDomain`](/api/rxio-devtools/type-aliases/DevToolsProviderDomain.md) |
