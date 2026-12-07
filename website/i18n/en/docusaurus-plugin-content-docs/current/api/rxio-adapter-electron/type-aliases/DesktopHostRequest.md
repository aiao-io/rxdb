# DesktopHostRequest

```ts
type DesktopHostRequest =
  | DesktopHostHandshakeRequest
  | DesktopHostOpenRequest
  | DesktopHostExecuteRequest
  | DesktopHostVersionRequest
  | DesktopHostCloseRequest
  | DesktopHostMuteRequest
  | DesktopHostDropRequest;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:158](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L158)

renderer 可以发给 host 的全部请求。
