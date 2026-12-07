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

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:158](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L158)

renderer 可以发给 host 的全部请求。
