# AdminShellProvider()

```ts
function AdminShellProvider(props): ReactElement;
```

Defined in: [context.tsx:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/context.tsx#L28)

为子树提供外壳，并在挂载期间把外壳绑定到浏览器（快捷键、主题、布局变量、标题）。
为避免首屏闪烁，建议在首次渲染之前就调用 `shell.attach()`；`attach` 幂等。

## Parameters

| Parameter | Type                                                                                     | Description  |
| --------- | ---------------------------------------------------------------------------------------- | ------------ |
| `props`   | [`AdminShellProviderProps`](/api/rxio-admin-react/interfaces/AdminShellProviderProps.md) | 外壳与子树。 |

## Returns

`ReactElement`

Provider 元素。
