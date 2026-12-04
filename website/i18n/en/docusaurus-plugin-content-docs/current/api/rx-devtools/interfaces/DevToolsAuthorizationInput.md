# DevToolsAuthorizationInput

Defined in: [v2/authorization.ts:105](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L105)

一次操作授权的输入；三项配置全部来自本地，`domain` / `operation` 来自 wire。

## Properties

### capability \{#capability\}

```ts
readonly capability: DevToolsCapability;
```

Defined in: [v2/authorization.ts:107](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L107)

本地配置的档位。

---

### descriptors \{#descriptors\}

```ts
readonly descriptors: readonly DevToolsProviderDescriptor[];
```

Defined in: [v2/authorization.ts:111](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L111)

本 session 存在的 provider 声明。

---

### domain \{#domain\}

```ts
readonly domain: "database" | "files" | "settings";
```

Defined in: [v2/authorization.ts:113](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L113)

请求的领域。

---

### mutationPolicy \{#mutationpolicy\}

```ts
readonly mutationPolicy: DevToolsMutationPolicy;
```

Defined in: [v2/authorization.ts:109](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L109)

本地配置的写入开关。

---

### operation \{#operation\}

```ts
readonly operation: string;
```

Defined in: [v2/authorization.ts:115](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/authorization.ts#L115)

请求的操作名；wire 上可能是任意字符串。
