# TAURI_DESKTOP_REQUEST_COMMAND

```ts
const TAURI_DESKTOP_REQUEST_COMMAND: 'rxdb_desktop_request' = 'rxdb_desktop_request';
```

Defined in: [rxio-adapter-tauri/src/tauri-host-transport.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-tauri/src/tauri-host-transport.ts#L26)

Rust 侧 `#[tauri::command]` 的名字。

## Remarks

`generate_handler!` 注册的应用自定义命令不受 capability 门禁约束，
因此接上桌面数据库**不需要**给应用授予 `sql` / `fs` / `shell` 任何插件权限（AC#1）。
