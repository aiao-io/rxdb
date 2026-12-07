# DesktopHostExecuteRequest

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:116](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L116)

在已打开的会话上执行 SQL。

## Properties

### bindings \{#bindings\}

```ts
readonly bindings: readonly SQLiteCompatibleType[];
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:120](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L120)

---

### kind \{#kind\}

```ts
readonly kind: "execute";
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L117)

---

### sessionId \{#sessionid\}

```ts
readonly sessionId: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:118](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L118)

---

### sql \{#sql\}

```ts
readonly sql: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:119](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L119)
