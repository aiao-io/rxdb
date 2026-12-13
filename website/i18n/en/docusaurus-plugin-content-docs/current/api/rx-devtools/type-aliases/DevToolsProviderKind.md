---
sidebar_label: 'DevToolsProviderKind⟨TDomain⟩'
---

# DevToolsProviderKind`<TDomain>`

```ts
type DevToolsProviderKind<TDomain> = (typeof DEVTOOLS_PROVIDER_KINDS)[TDomain][number];
```

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L39)

领域到语义 kind 的映射。

## Type Parameters

| Type Parameter                                                                                                                              | Default type                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| <a id="type-parameter-tdomain"></a> `TDomain` _extends_ [`DevToolsProviderDomain`](/api/rx-devtools/type-aliases/DevToolsProviderDomain.md) | [`DevToolsProviderDomain`](/api/rx-devtools/type-aliases/DevToolsProviderDomain.md) |
