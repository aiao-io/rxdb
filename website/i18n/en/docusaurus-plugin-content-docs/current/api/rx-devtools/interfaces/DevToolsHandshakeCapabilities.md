# DevToolsHandshakeCapabilities

Defined in: [packages/rx-devtools/src/v2/wire.ts:101](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L101)

connector 在 HANDSHAKE 中告知的能力面。

## Properties

### capability \{#capability\}

```ts
readonly capability: DevToolsCapability;
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L103)

connector owner 本地配置的档位；**只是告知**，panel 不得据此放宽自身校验。

---

### descriptors \{#descriptors\}

```ts
readonly descriptors: readonly DevToolsProviderDescriptor[];
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L105)

本 session 存在的 provider；领域缺席是合法形状，请求它返回 `provider_unsupported`。
