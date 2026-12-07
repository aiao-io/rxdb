# DevToolsConnectorEndpointPorts

Defined in: [v2/endpoint.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L91)

端点的构造端口。

## Properties

### capability \{#capability\}

```ts
readonly capability: DevToolsCapability;
```

Defined in: [v2/endpoint.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L97)

connector owner 本地配置的档位；wire 上回显的值不作数。

---

### clock \{#clock\}

```ts
readonly clock: DevToolsClock;
```

Defined in: [v2/endpoint.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L95)

全部时限的唯一注入点。

---

### legacyHandshake \{#legacyhandshake\}

```ts
readonly legacyHandshake: AnyDevToolsMessage;
```

Defined in: [v2/endpoint.ts:103](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L103)

owner 自己构造的 eager v1 握手；端点只决定它何时出门。

---

### mutationPolicy \{#mutationpolicy\}

```ts
readonly mutationPolicy: DevToolsMutationPolicy;
```

Defined in: [v2/endpoint.ts:99](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L99)

connector owner 本地配置的写入开关。

---

### providers \{#providers\}

```ts
readonly providers: DevToolsProviderRegistry;
```

Defined in: [v2/endpoint.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L101)

provider 接缝。

---

### send \{#send\}

```ts
readonly send: (message) => void;
```

Defined in: [v2/endpoint.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L93)

出站回调；v1 legacy 握手与 v2 帧都走这里。

#### Parameters

| Parameter | Type                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| `message` | [`DevToolsConnectorNegotiationMessage`](/api/rxio-devtools/type-aliases/DevToolsConnectorNegotiationMessage.md) |

#### Returns

`void`

---

### supportedVersions? \{#supportedversions\}

```ts
readonly supportedVersions?: readonly number[];
```

Defined in: [v2/endpoint.ts:105](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/endpoint.ts#L105)

覆盖本端声明的协议版本列表，默认 `[2, 1]`。
