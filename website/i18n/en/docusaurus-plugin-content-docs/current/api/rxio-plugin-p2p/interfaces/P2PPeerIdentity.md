# P2PPeerIdentity

Defined in: [rxio-plugin-p2p/src/session/identity.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/identity.ts#L12)

会话一端的身份：认证主体加运行实例。

## Properties

### instanceId \{#instanceid\}

```ts
readonly instanceId: string;
```

Defined in: [rxio-plugin-p2p/src/session/identity.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/identity.ts#L16)

运行实例标识：同一设备上的多个实例（标签页、应用进程）各不相同。

---

### principal \{#principal\}

```ts
readonly principal: P2PPrincipal;
```

Defined in: [rxio-plugin-p2p/src/session/identity.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/identity.ts#L14)

认证宿主验证过的用户与设备。
