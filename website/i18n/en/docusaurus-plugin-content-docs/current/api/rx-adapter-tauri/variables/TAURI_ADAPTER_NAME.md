# TAURI_ADAPTER_NAME

```ts
const TAURI_ADAPTER_NAME: 'sqlite-tauri';
```

Defined in: [packages/rx-adapter-tauri/src/tauri-adapter.interface.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-tauri/src/tauri-adapter.interface.ts#L25)

适配器在 `AiaoRxAdapters` 注册表中的名字。

## Remarks

`satisfies` 把它钉在共享层的登记表上：这个名字改了而 `DESKTOP_HOST_ADAPTER_NAMES` 没跟上，
是编译错误而不是某个下游在运行期才发现的 `adapter_mismatch`。
