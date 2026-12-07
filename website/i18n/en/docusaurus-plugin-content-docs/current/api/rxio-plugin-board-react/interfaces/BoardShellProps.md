# BoardShellProps

Defined in: [rxio-plugin-board-react/src/board-shell.tsx:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/board-shell.tsx#L17)

[BoardShell](/api/rxio-plugin-board-react/functions/BoardShell.md) 的属性。

## Properties

### options \{#options\}

```ts
readonly options: BoardShellOptions;
```

Defined in: [rxio-plugin-board-react/src/board-shell.tsx:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board-react/src/board-shell.tsx#L22)

宿主配置：实例工厂、本地适配器名、可选的演示数据。传稳定引用（模块级常量或 `useMemo`）——
引用变化会重建外壳并断开当前看板。Angular 绑定的同名输入为 `options`。
