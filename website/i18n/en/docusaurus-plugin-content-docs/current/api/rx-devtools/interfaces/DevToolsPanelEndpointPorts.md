# DevToolsPanelEndpointPorts

Defined in: [rx-devtools/src/v2/panel-endpoint.ts:144](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/panel-endpoint.ts#L144)

panel 数据面客户端的构造端口。

## Properties

### clock \{#clock\}

```ts
readonly clock: DevToolsClock;
```

Defined in: [rx-devtools/src/v2/panel-endpoint.ts:148](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/panel-endpoint.ts#L148)

请求超时的唯一计时来源。

---

### send \{#send\}

```ts
readonly send: (message) => void;
```

Defined in: [rx-devtools/src/v2/panel-endpoint.ts:146](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/panel-endpoint.ts#L146)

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

Defined in: [rx-devtools/src/v2/panel-endpoint.ts:150](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/panel-endpoint.ts#L150)

本端支持的协议版本；缺省 `[2, 1]`。
