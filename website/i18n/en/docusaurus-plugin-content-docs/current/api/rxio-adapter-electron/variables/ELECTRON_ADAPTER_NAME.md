# ELECTRON_ADAPTER_NAME

```ts
const ELECTRON_ADAPTER_NAME: 'sqlite-electron';
```

Defined in: [rxio-adapter-electron/src/electron-adapter.interface.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/electron-adapter.interface.ts#L25)

适配器在 `RxDBAdapters` 注册表中的名字。

## Remarks

`satisfies` 把它钉在共享层的登记表上：这个名字改了而 `DESKTOP_HOST_ADAPTER_NAMES` 没跟上，
是编译错误而不是某个下游在运行期才发现的 `adapter_mismatch`。
