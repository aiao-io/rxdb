# DesktopHostChangeEventMessage

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:195](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L195)

host 主动推送给 renderer 的变更事件。

## Properties

### event \{#event\}

```ts
readonly event: SqliteChangeEvent;
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:198](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L198)

---

### kind \{#kind\}

```ts
readonly kind: "change";
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:196](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L196)

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string;
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:197](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L197)
