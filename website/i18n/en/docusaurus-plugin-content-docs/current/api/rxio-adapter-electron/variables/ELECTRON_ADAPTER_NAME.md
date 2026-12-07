# ELECTRON_ADAPTER_NAME

```ts
const ELECTRON_ADAPTER_NAME: 'sqlite-electron';
```

Defined in: [rxio-adapter-electron/src/electron-adapter.interface.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-electron/src/electron-adapter.interface.ts#L25)

适配器在 `RxDBAdapters` 注册表中的名字。

## Remarks

`satisfies` 把它钉在共享层的登记表上：这个名字改了而 `DESKTOP_HOST_ADAPTER_NAMES` 没跟上，
是编译错误而不是某个下游在运行期才发现的 `adapter_mismatch`。
