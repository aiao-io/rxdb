# DevToolsPanelEndpointPorts

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:144](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L144)

panel 数据面客户端的构造端口。

## Properties

### clock \{#clock\}

```ts
readonly clock: DevToolsClock;
```

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L148)

请求超时的唯一计时来源。

---

### send \{#send\}

```ts
readonly send: (message) => void;
```

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:146](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L146)

出站回调；由平台 driver 接到具体 transport 上。

#### Parameters

| Parameter | Type                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------- |
| `message` | [`DevToolsPanelNegotiationMessage`](/api/rx-devtools/type-aliases/DevToolsPanelNegotiationMessage.md) |

#### Returns

`void`

---

### supportedVersions? \{#supportedversions\}

```ts
readonly supportedVersions?: readonly number[];
```

Defined in: [packages/rx-devtools/src/v2/panel-endpoint.ts:150](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/panel-endpoint.ts#L150)

本端支持的协议版本；缺省 `[2, 1]`。
