# DesktopHostFileReadResult

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:331](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L331)

`file.read` 的一帧结果。

## Properties

### chunk \{#chunk\}

```ts
readonly chunk: Uint8Array<ArrayBuffer>;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:333](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L333)

本帧内容；`length` 覆盖到文件尾时可能短于请求长度。宿主缓冲区必为普通 `ArrayBuffer`（同上）。

---

### eof \{#eof\}

```ts
readonly eof: boolean;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:335](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L335)

本帧读到文件尾时为 `true`。
